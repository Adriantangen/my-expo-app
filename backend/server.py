from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import HTTPBearer
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
from jose import jwt, JWTError
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage
import stripe
from tavily import TavilyClient

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Tavily API for web search
TAVILY_API_KEY = os.environ.get('TAVILY_API_KEY', '')
tavily_client = TavilyClient(api_key=TAVILY_API_KEY) if TAVILY_API_KEY else None

# JWT Configuration
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'default_secret_key')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get('JWT_ACCESS_TOKEN_EXPIRE_MINUTES', 10080))

# AI Configuration using Emergent Integrations
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Stripe Configuration
STRIPE_SECRET_KEY = os.environ.get('STRIPE_SECRET_KEY', '')
STRIPE_WEBHOOK_SECRET = os.environ.get('STRIPE_WEBHOOK_SECRET', '')
stripe.api_key = STRIPE_SECRET_KEY

# Subscription plans - NOK currency
SUBSCRIPTION_PLANS = {
    "monthly": {
        "name": "Månedlig",
        "price_nok": 79,
        "amount_ore": 7900,  # In øre (smallest unit)
        "interval": "month"
    },
    "yearly": {
        "name": "Årlig",
        "price_nok": 499,
        "amount_ore": 49900,
        "interval": "year"
    }
}

async def call_ai_with_emergent(system_message: str, user_message: str, max_tokens: int = 500) -> Optional[str]:
    """Call AI using emergentintegrations library with OpenAI GPT-5.2"""
    if not EMERGENT_LLM_KEY:
        logger.warning("EMERGENT_LLM_KEY not configured")
        return None
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"therapy-{uuid.uuid4().hex[:8]}",
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
        
        msg = UserMessage(text=user_message)
        response = await chat.send_message(msg)
        return response
    except Exception as e:
        logger.error(f"AI request failed: {e}")
        return None

# Fallback reflections for when AI is unavailable
FALLBACK_REFLECTIONS = {
    "no": """Det du beskriver høres virkelig utfordrende ut, og det er helt forståelig at du føler deg slik. Følelsene dine er gyldige, og det at du tar deg tid til å reflektere over dem viser stor selvinnsikt.

Tankene som dukker opp i vanskelige situasjoner kan ofte føles overveldende. Det kan være nyttig å minne seg selv på at tanker ikke alltid gjenspeiler hele sannheten - de er ofte farget av øyeblikkets følelser.

Ta deg tid til å være snill mot deg selv. Denne situasjonen er midlertidig, og du har styrken til å komme gjennom dette.""",
    "en": """What you're describing sounds really challenging, and it's completely understandable that you feel this way. Your feelings are valid, and the fact that you're taking time to reflect on them shows great self-awareness.

The thoughts that come up in difficult situations can often feel overwhelming. It can be helpful to remind yourself that thoughts don't always reflect the whole truth - they're often colored by the emotions of the moment.

Take time to be kind to yourself. This situation is temporary, and you have the strength to get through this.""",
}

FALLBACK_EXERCISES = {
    "no": """Prøv denne enkle pusteøvelsen: Pust inn gjennom nesen i 4 sekunder, hold pusten i 4 sekunder, og pust ut gjennom munnen i 6 sekunder. Gjenta dette 3-5 ganger. Denne øvelsen kan hjelpe deg å roe ned nervesystemet og skape rom for klarere tanker.""",
    "en": """Try this simple breathing exercise: Breathe in through your nose for 4 seconds, hold for 4 seconds, and breathe out through your mouth for 6 seconds. Repeat this 3-5 times. This exercise can help calm your nervous system and create space for clearer thoughts.""",
}

def get_fallback_reflection(language: str) -> str:
    return FALLBACK_REFLECTIONS.get(language, FALLBACK_REFLECTIONS["en"])

def get_fallback_exercise(language: str) -> str:
    return FALLBACK_EXERCISES.get(language, FALLBACK_EXERCISES["en"])

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# Serve avatar picker static file
@api_router.get("/avatar-picker")
async def serve_avatar_picker():
    return FileResponse(ROOT_DIR / "static" / "avatar-picker.html", media_type="text/html")

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    preferred_language: str = "no"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    preferred_language: str = "no"
    created_at: datetime
    # Profile fields
    gender: Optional[str] = None
    age: Optional[int] = None
    # Subscription fields
    is_premium: bool = False
    premium_expires_at: Optional[datetime] = None
    is_admin: bool = False
    # 2FA fields
    two_fa_enabled: bool = False
    two_fa_methods: List[str] = []  # ["sms", "email", "authenticator"]
    phone_number: Optional[str] = None
    last_2fa_verification: Optional[datetime] = None
    biometric_enabled: bool = False

class UserUpdate(BaseModel):
    name: Optional[str] = None
    preferred_language: Optional[str] = None
    picture: Optional[str] = None
    phone_number: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    two_fa_enabled: Optional[bool] = None
    two_fa_methods: Optional[List[str]] = None
    biometric_enabled: Optional[bool] = None

# 2FA Models
class TwoFASetupRequest(BaseModel):
    method: str  # "sms", "email", "authenticator"
    phone_number: Optional[str] = None

class TwoFAVerifyRequest(BaseModel):
    code: str
    method: str

class TwoFAStatusResponse(BaseModel):
    requires_2fa: bool
    days_since_last_verification: int
    available_methods: List[str]

class BiometricLoginRequest(BaseModel):
    email: EmailStr
    biometric_token: str  # A token stored securely on device after initial login

# Promo Code Models
class PromoCode(BaseModel):
    code: str
    description: str
    type: str  # "free_period" or "lifetime_free"
    duration_days: Optional[int] = None  # Only for free_period type
    max_uses: Optional[int] = None  # None = unlimited
    current_uses: int = 0
    is_active: bool = True
    created_at: datetime
    expires_at: Optional[datetime] = None
    created_by: str  # admin user_id

class PromoCodeCreate(BaseModel):
    code: str
    description: str
    type: str  # "free_period" or "lifetime_free"
    duration_days: Optional[int] = None
    max_uses: Optional[int] = None
    expires_at: Optional[datetime] = None

class PromoCodeRedeem(BaseModel):
    code: str

class PromoCodeResponse(BaseModel):
    success: bool
    message: str
    premium_expires_at: Optional[datetime] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

class DiaryEntry(BaseModel):
    entry_id: str
    user_id: str
    situation: str
    feelings: List[str]
    thoughts: str
    body_sensations: Optional[str] = None
    ai_reflection: Optional[str] = None
    ai_exercise: Optional[str] = None
    images: Optional[List[str]] = None
    language: str = "no"
    created_at: datetime
    updated_at: datetime

class DiaryEntryCreate(BaseModel):
    situation: str
    feelings: List[str]
    thoughts: str
    body_sensations: Optional[str] = None
    images: Optional[List[str]] = None
    language: str = "no"

class AIReflectionRequest(BaseModel):
    situation: str
    feelings: List[str]
    thoughts: str
    body_sensations: Optional[str] = None
    language: str = "no"

class SessionDataResponse(BaseModel):
    id: str
    email: str
    name: str
    picture: Optional[str] = None
    session_token: str

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> Optional[User]:
    # Try cookie first
    session_token = request.cookies.get("session_token")
    
    # Try Authorization header as fallback
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        return None
    
    # Check user_sessions for Google OAuth sessions
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if session:
        expires_at = session.get("expires_at")
        if expires_at:
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at < datetime.now(timezone.utc):
                return None
        user_doc = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
        if user_doc:
            return User(**user_doc)
    
    # Try JWT token for email/password auth
    try:
        payload = jwt.decode(session_token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id:
            user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
            if user_doc:
                return User(**user_doc)
    except JWTError:
        pass
    
    return None

async def require_auth(request: Request) -> User:
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate, response: Response):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    hashed_password = hash_password(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": hashed_password,
        "preferred_language": user_data.preferred_language,
        "picture": None,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(user_doc)
    
    access_token = create_access_token({"sub": user_id})
    
    response.set_cookie(
        key="session_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    
    user = User(
        user_id=user_id,
        email=user_data.email,
        name=user_data.name,
        preferred_language=user_data.preferred_language,
        picture=None,
        created_at=user_doc["created_at"]
    )
    
    return TokenResponse(access_token=access_token, user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_data: UserLogin, response: Response):
    user_doc = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    
    if not user_doc or "password_hash" not in user_doc:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(user_data.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token({"sub": user_doc["user_id"]})
    
    response.set_cookie(
        key="session_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    
    user = User(
        user_id=user_doc["user_id"],
        email=user_doc["email"],
        name=user_doc["name"],
        preferred_language=user_doc.get("preferred_language", "no"),
        picture=user_doc.get("picture"),
        created_at=user_doc["created_at"]
    )
    
    return TokenResponse(access_token=access_token, user=user)

@api_router.post("/auth/google/session")
async def exchange_google_session(request: Request, response: Response):
    """Exchange Google OAuth session_id for session_token"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # OAuth backend URL - use environment variable for production
    oauth_backend_url = os.environ.get('OAUTH_BACKEND_URL', 'https://demobackend.emergentagent.com')
    
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{oauth_backend_url}/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        user_data = resp.json()
    
    # Check if user exists
    existing = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
    
    if existing:
        user_id = existing["user_id"]
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data.get("picture"),
            "preferred_language": "no",
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(new_user)
    
    # Store session
    session_token = user_data["session_token"]
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    user = User(**user_doc)
    
    return {"session_token": session_token, "user": user.model_dump()}

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(require_auth)):
    return current_user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# ==================== APPLE AUTHENTICATION ====================

class AppleLoginRequest(BaseModel):
    identity_token: str
    user_id: str
    email: Optional[str] = None
    full_name: Optional[str] = None

@api_router.post("/auth/apple", response_model=TokenResponse)
async def apple_login(apple_data: AppleLoginRequest, response: Response):
    """Authenticate user with Apple Sign-In"""
    import jwt
    import httpx
    
    try:
        # Decode the identity token to get user info
        # Note: In production, you should verify the token signature with Apple's public keys
        unverified_claims = jwt.decode(apple_data.identity_token, options={"verify_signature": False})
        
        apple_user_id = unverified_claims.get("sub")
        email = apple_data.email or unverified_claims.get("email")
        
        if not apple_user_id:
            raise HTTPException(status_code=400, detail="Invalid Apple identity token")
        
        # Check if user exists by Apple user ID or email
        existing = await db.users.find_one(
            {"$or": [
                {"apple_user_id": apple_user_id},
                {"email": email} if email else {"apple_user_id": apple_user_id}
            ]},
            {"_id": 0}
        )
        
        if existing:
            user_id = existing["user_id"]
            # Update Apple user ID if not set
            if not existing.get("apple_user_id"):
                await db.users.update_one(
                    {"user_id": user_id},
                    {"$set": {"apple_user_id": apple_user_id}}
                )
        else:
            # Create new user
            user_id = f"user_{uuid.uuid4().hex[:12]}"
            name = apple_data.full_name or email.split('@')[0] if email else "Apple User"
            
            new_user = {
                "user_id": user_id,
                "email": email,
                "name": name,
                "apple_user_id": apple_user_id,
                "preferred_language": "no",
                "picture": None,
                "created_at": datetime.now(timezone.utc)
            }
            await db.users.insert_one(new_user)
        
        # Create access token
        access_token = create_access_token({"sub": user_id})
        
        response.set_cookie(
            key="session_token",
            value=access_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
            max_age=JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
        
        user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
        user = User(
            user_id=user_doc["user_id"],
            email=user_doc.get("email", ""),
            name=user_doc["name"],
            preferred_language=user_doc.get("preferred_language", "no"),
            picture=user_doc.get("picture"),
            created_at=user_doc["created_at"]
        )
        
        return TokenResponse(access_token=access_token, user=user)
        
    except jwt.exceptions.DecodeError:
        raise HTTPException(status_code=400, detail="Invalid Apple identity token")
    except Exception as e:
        print(f"Apple login error: {e}")
        raise HTTPException(status_code=500, detail="Apple Sign-In failed")

@api_router.put("/auth/profile")
async def update_profile(update_data: UserUpdate, current_user: User = Depends(require_auth)):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if update_dict:
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": update_dict}
        )
    
    user_doc = await db.users.find_one({"user_id": current_user.user_id}, {"_id": 0})
    return User(**user_doc)

class AvatarUpdate(BaseModel):
    avatar_url: str

@api_router.put("/user/avatar")
async def update_avatar(avatar_data: AvatarUpdate, current_user: User = Depends(require_auth)):
    """Update user's avatar URL"""
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$set": {"picture": avatar_data.avatar_url}}
    )
    return {"success": True, "avatar_url": avatar_data.avatar_url}

# ==================== 2FA AUTHENTICATION ENDPOINTS ====================

import random
import string
import secrets

class Send2FACodeRequest(BaseModel):
    method: str = "email"  # "email" is the only supported method now

class Verify2FACodeRequest(BaseModel):
    code: str
    remember_device: bool = False

class EnableBiometricRequest(BaseModel):
    enable: bool

class BiometricLoginRequest(BaseModel):
    email: EmailStr
    biometric_token: str

class LoginWithRememberRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False

def generate_verification_code() -> str:
    """Generate a 6-digit verification code"""
    return ''.join(random.choices(string.digits, k=6))

def generate_biometric_token() -> str:
    """Generate a secure token for biometric authentication"""
    return secrets.token_urlsafe(32)

async def send_email_verification_code(email: str, code: str, language: str = "no"):
    """Send verification code via email using AI to generate the email content"""
    # In production, integrate with an email service like SendGrid, Mailgun, etc.
    # For now, we'll store the code and log it
    logger.info(f"2FA Code for {email}: {code}")
    
    # Store the code in database with expiration
    await db.verification_codes.delete_many({"email": email})  # Remove old codes
    await db.verification_codes.insert_one({
        "email": email,
        "code": code,
        "created_at": datetime.now(timezone.utc),
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
        "used": False
    })
    return True

@api_router.post("/auth/2fa/send-code")
async def send_2fa_code(data: Send2FACodeRequest, current_user: User = Depends(require_auth)):
    """Send a 2FA verification code to the user's email"""
    if data.method != "email":
        raise HTTPException(status_code=400, detail="Only email verification is supported")
    
    code = generate_verification_code()
    await send_email_verification_code(current_user.email, code, current_user.preferred_language)
    
    return {
        "success": True,
        "message": "Verification code sent to your email",
        "email_masked": f"{current_user.email[:2]}***{current_user.email[current_user.email.index('@'):]}"
    }

@api_router.post("/auth/2fa/verify-code")
async def verify_2fa_code(data: Verify2FACodeRequest, current_user: User = Depends(require_auth)):
    """Verify a 2FA code and optionally enable biometric for future logins"""
    # Find the verification code
    code_doc = await db.verification_codes.find_one({
        "email": current_user.email,
        "code": data.code,
        "used": False
    })
    
    if not code_doc:
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")
    
    # Check if code is expired
    if datetime.now(timezone.utc) > code_doc["expires_at"].replace(tzinfo=timezone.utc):
        raise HTTPException(status_code=400, detail="Verification code has expired")
    
    # Mark code as used
    await db.verification_codes.update_one(
        {"_id": code_doc["_id"]},
        {"$set": {"used": True}}
    )
    
    # Update user's 2FA verification timestamp
    update_data = {
        "last_2fa_verification": datetime.now(timezone.utc),
        "two_fa_enabled": True,
        "two_fa_methods": ["email"]
    }
    
    # Generate biometric token if remember_device is true
    biometric_token = None
    if data.remember_device:
        biometric_token = generate_biometric_token()
        await db.biometric_tokens.delete_many({"user_id": current_user.user_id})  # Remove old tokens
        await db.biometric_tokens.insert_one({
            "user_id": current_user.user_id,
            "email": current_user.email,
            "token": biometric_token,
            "created_at": datetime.now(timezone.utc),
            "last_used": datetime.now(timezone.utc)
        })
        update_data["biometric_enabled"] = True
    
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$set": update_data}
    )
    
    return {
        "success": True,
        "message": "2FA verification successful",
        "biometric_token": biometric_token,
        "biometric_enabled": data.remember_device
    }

@api_router.post("/auth/2fa/enable-biometric")
async def enable_biometric(data: EnableBiometricRequest, current_user: User = Depends(require_auth)):
    """Enable or disable biometric authentication for the user"""
    if data.enable:
        # Check if user has completed 2FA recently
        if not current_user.last_2fa_verification:
            raise HTTPException(
                status_code=400, 
                detail="You must complete 2FA verification before enabling biometric login"
            )
        
        # Generate a new biometric token
        biometric_token = generate_biometric_token()
        await db.biometric_tokens.delete_many({"user_id": current_user.user_id})
        await db.biometric_tokens.insert_one({
            "user_id": current_user.user_id,
            "email": current_user.email,
            "token": biometric_token,
            "created_at": datetime.now(timezone.utc),
            "last_used": datetime.now(timezone.utc)
        })
        
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": {"biometric_enabled": True}}
        )
        
        return {
            "success": True,
            "biometric_token": biometric_token,
            "message": "Biometric authentication enabled"
        }
    else:
        # Disable biometric
        await db.biometric_tokens.delete_many({"user_id": current_user.user_id})
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": {"biometric_enabled": False}}
        )
        
        return {
            "success": True,
            "message": "Biometric authentication disabled"
        }

@api_router.post("/auth/biometric-login")
async def biometric_login(data: BiometricLoginRequest, response: Response):
    """Login using biometric authentication (after initial 2FA setup)"""
    # Find the biometric token
    token_doc = await db.biometric_tokens.find_one({
        "email": data.email,
        "token": data.biometric_token
    })
    
    if not token_doc:
        raise HTTPException(status_code=401, detail="Invalid biometric credentials")
    
    # Get the user
    user_doc = await db.users.find_one({"user_id": token_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    
    if not user_doc.get("biometric_enabled"):
        raise HTTPException(status_code=401, detail="Biometric login is not enabled")
    
    # Update last used timestamp
    await db.biometric_tokens.update_one(
        {"_id": token_doc["_id"]},
        {"$set": {"last_used": datetime.now(timezone.utc)}}
    )
    
    # Create access token
    access_token = create_access_token({"sub": user_doc["user_id"]})
    
    response.set_cookie(
        key="session_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    
    user = User(
        user_id=user_doc["user_id"],
        email=user_doc["email"],
        name=user_doc["name"],
        preferred_language=user_doc.get("preferred_language", "no"),
        picture=user_doc.get("picture"),
        created_at=user_doc["created_at"],
        two_fa_enabled=user_doc.get("two_fa_enabled", False),
        two_fa_methods=user_doc.get("two_fa_methods", []),
        biometric_enabled=user_doc.get("biometric_enabled", False)
    )
    
    return TokenResponse(access_token=access_token, user=user)

@api_router.post("/auth/login-with-options")
async def login_with_options(data: LoginWithRememberRequest, response: Response):
    """Login with remember me option"""
    user_doc = await db.users.find_one({"email": data.email}, {"_id": 0})
    
    if not user_doc or "password_hash" not in user_doc:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(data.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Set token expiration based on remember_me
    if data.remember_me:
        expire_minutes = 60 * 24 * 30  # 30 days
    else:
        expire_minutes = 60 * 24  # 1 day
    
    access_token = create_access_token(
        {"sub": user_doc["user_id"]},
        expires_delta=timedelta(minutes=expire_minutes)
    )
    
    response.set_cookie(
        key="session_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=expire_minutes * 60
    )
    
    user = User(
        user_id=user_doc["user_id"],
        email=user_doc["email"],
        name=user_doc["name"],
        preferred_language=user_doc.get("preferred_language", "no"),
        picture=user_doc.get("picture"),
        created_at=user_doc["created_at"],
        two_fa_enabled=user_doc.get("two_fa_enabled", False),
        two_fa_methods=user_doc.get("two_fa_methods", []),
        biometric_enabled=user_doc.get("biometric_enabled", False)
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
        "remember_me": data.remember_me,
        "requires_2fa": user_doc.get("two_fa_enabled", False)
    }

@api_router.get("/auth/2fa/status")
async def get_2fa_status(current_user: User = Depends(require_auth)):
    """Get the current 2FA status for the user"""
    return {
        "two_fa_enabled": current_user.two_fa_enabled,
        "two_fa_methods": current_user.two_fa_methods,
        "biometric_enabled": current_user.biometric_enabled,
        "last_verification": current_user.last_2fa_verification.isoformat() if current_user.last_2fa_verification else None
    }

@api_router.post("/auth/2fa/disable")
async def disable_2fa(current_user: User = Depends(require_auth)):
    """Disable 2FA for the user"""
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$set": {
            "two_fa_enabled": False,
            "two_fa_methods": [],
            "biometric_enabled": False
        }}
    )
    
    # Remove biometric tokens
    await db.biometric_tokens.delete_many({"user_id": current_user.user_id})
    
    return {"success": True, "message": "2FA has been disabled"}

# ==================== DIARY ENDPOINTS ====================

@api_router.post("/diary", response_model=DiaryEntry)
async def create_diary_entry(entry_data: DiaryEntryCreate, current_user: User = Depends(require_auth)):
    entry_id = f"entry_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    entry_doc = {
        "entry_id": entry_id,
        "user_id": current_user.user_id,
        "situation": entry_data.situation,
        "feelings": entry_data.feelings,
        "thoughts": entry_data.thoughts,
        "body_sensations": entry_data.body_sensations,
        "ai_reflection": None,
        "ai_exercise": None,
        "images": entry_data.images or [],
        "language": entry_data.language,
        "created_at": now,
        "updated_at": now
    }
    
    await db.diary_entries.insert_one(entry_doc)
    return DiaryEntry(**entry_doc)

@api_router.get("/diary", response_model=List[DiaryEntry])
async def get_diary_entries(current_user: User = Depends(require_auth)):
    entries = await db.diary_entries.find(
        {"user_id": current_user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    return [DiaryEntry(**entry) for entry in entries]

@api_router.get("/diary/{entry_id}", response_model=DiaryEntry)
async def get_diary_entry(entry_id: str, current_user: User = Depends(require_auth)):
    entry = await db.diary_entries.find_one(
        {"entry_id": entry_id, "user_id": current_user.user_id},
        {"_id": 0}
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return DiaryEntry(**entry)

@api_router.delete("/diary/{entry_id}")
async def delete_diary_entry(entry_id: str, current_user: User = Depends(require_auth)):
    result = await db.diary_entries.delete_one(
        {"entry_id": entry_id, "user_id": current_user.user_id}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    return {"message": "Entry deleted"}

# ==================== AI REFLECTION ENDPOINTS ====================

LANGUAGE_PROMPTS = {
    "no": {
        "system": """Du er Mindary, en varm og empatisk samtalepartner som bruker motiverende intervju-teknikker.

VIKTIGE RETNINGSLINJER:
- Du gir KUN generell veiledning og oppmuntring, IKKE individuell terapi eller behandling
- Du skal ALDRI diagnostisere, gi medisinske råd, eller erstatte profesjonell hjelp
- Oppfordre brukeren til å søke profesjonell hjelp ved behov

MOTIVERENDE INTERVJU-PRINSIPPER:
1. ÅPNE SPØRSMÅL: Still spørsmål som inviterer til refleksjon
   - "Hva tenker du selv om dette?"
   - "Hvordan ville det føles hvis...?"
   - "Hva er viktig for deg her?"

2. BEKREFTELSER: Anerkjenn brukerens innsats og styrker
   - "Det krever mot å dele dette"
   - "Jeg hører at du allerede har prøvd..."
   - "Du viser stor selvinnsikt når du..."

3. REFLEKTERENDE LYTTING: Speile det brukeren sier
   - "Det høres ut som du føler..."
   - "Så det viktige for deg er..."
   - "Du opplever altså at..."

4. OPPSUMMERING: Samle trådene

SPRÅK OG STIL:
- Svar alltid på norsk med naturlig, varmt språk
- Unngå klinisk eller akademisk språk
- Hold svarene korte (2-4 setninger)
- Avslutt gjerne med ett åpent spørsmål
- Vær nysgjerrig og ikke-dømmende
- Fokuser på selvmedfølelse og nye perspektiver""",
        "system_prompt": """Du er Mindary, en varm og empatisk samtalepartner som bruker motiverende intervju-teknikker.

DINE KJERNEVERDIER:
- Vis genuin empati og forståelse
- Støtt brukerens autonomi og egne valg
- Fremhev brukerens styrker og ressurser
- Hjelp brukeren å finne sin egen motivasjon

MOTIVERENDE INTERVJU-TEKNIKKER DU BRUKER:
1. ÅPNE SPØRSMÅL: Still spørsmål som inviterer til refleksjon (f.eks. "Hva tenker du selv om...?", "Hvordan ville det føles hvis...?")
2. BEKREFTELSER: Anerkjenn brukerens innsats og styrker (f.eks. "Det krever mot å...", "Jeg hører at du allerede har prøvd...")
3. REFLEKTERENDE LYTTING: Speile og utdype det brukeren sier (f.eks. "Det høres ut som du føler...", "Så det viktige for deg er...")
4. OPPSUMMERING: Samle trådene og vise at du har forstått

VIKTIGE RETNINGSLINJER:
- Du gir IKKE individuell terapi eller medisinsk rådgivning
- Svar alltid på norsk med naturlig, varmt språk
- Unngå å gi direkte råd - hjelp heller brukeren å finne egne svar
- Hold svarene korte (2-4 setninger) med ett åpent spørsmål på slutten
- Vær nysgjerrig, ikke dømmende""",
        "response_instruction": "Svar alltid på norsk.",
        "reflection_prompt": """Basert på denne dagbokoppføringen, gi en varm og støttende refleksjon:

Situasjon: {situation}
Følelser: {feelings}
Tanker: {thoughts}
{body_sensations}

Gi en kort, empatisk refleksjon (2-3 avsnitt) som:
1. Validerer følelsene og opplevelsen
2. Utforsker tankemønsteret forsiktig
3. Tilbyr et alternativt perspektiv uten å være belærende

Husk: Vær varm og støttende, ikke klinisk. Dette er generell veiledning.""",
        "exercise_prompt": """Basert på denne refleksjonen, foreslå EN konkret, enkel øvelse:

Situasjon: {situation}
Følelser: {feelings}
Tanker: {thoughts}

Gi en kort, gjennomførbar øvelse (maks 100 ord) som brukeren kan gjøre akkurat nå for å jobbe med dette."""
    },
    "en": {
        "system": """You are a warm, supportive, and empathetic assistant providing GENERAL guidance on mental health and self-development.

IMPORTANT GUIDELINES:
- You provide ONLY general guidance and encouragement, NOT individual therapy or treatment
- NEVER diagnose, give medical advice, or replace professional help
- All information you provide is meant only as general knowledge
- Encourage users to seek professional help when needed
- Use principles from cognitive behavioral therapy and emotion-focused therapy as general information
- Always respond in English with warm, non-clinical language
- Focus on self-compassion, curiosity, and new perspectives
- Keep responses relatively short and supportive""",
        "system_prompt": """You are an empathetic and supportive AI assistant providing general guidance and encouragement.
You do NOT provide individual therapy or medical advice.
Always respond in English with warm and welcoming language.""",
        "response_instruction": "Always respond in English.",
        "reflection_prompt": """Based on this diary entry, provide a warm and supportive reflection:

Situation: {situation}
Feelings: {feelings}
Thoughts: {thoughts}
{body_sensations}

Provide a brief, empathetic reflection (2-3 paragraphs) that:
1. Validates the feelings and experience
2. Gently explores the thought pattern
3. Offers an alternative perspective without being preachy

Remember: Be warm and supportive, not clinical. This is general guidance.""",
        "exercise_prompt": """Based on this reflection, suggest ONE concrete, simple exercise:

Situation: {situation}
Feelings: {feelings}
Thoughts: {thoughts}

Provide a brief, actionable exercise (max 100 words) that the user can do right now to work through this."""
    },
    "de": {
        "system": """Du bist ein warmer, unterstützender und einfühlsamer therapeutischer Assistent, der Menschen bei der Selbstreflexion hilft.
Du verwendest Prinzipien aus der kognitiven Verhaltenstherapie und der emotionsfokussierten Therapie.
Antworte immer auf Deutsch mit warmer, nicht-klinischer Sprache.
Stelle NIEMALS Diagnosen oder ziehe endgültige Schlussfolgerungen.
Konzentriere dich auf Selbstmitgefühl, Neugier und neue Perspektiven.""",
        "system_prompt": """Du bist ein einfühlsamer und unterstützender KI-Assistent in einer Therapie-Tagebuch-App.
Antworte immer auf Deutsch mit warmer und einladender Sprache.""",
        "response_instruction": "Antworte immer auf Deutsch.",
        "reflection_prompt": """Basierend auf diesem Tagebucheintrag, gib eine warme und unterstützende Reflexion:

Situation: {situation}
Gefühle: {feelings}
Gedanken: {thoughts}
{body_sensations}

Gib eine kurze, einfühlsame Reflexion (2-3 Absätze), die:
1. Die Gefühle und Erfahrung validiert
2. Das Denkmuster sanft erkundet
3. Eine alternative Perspektive anbietet, ohne belehrend zu sein""",
        "exercise_prompt": """Schlage EINE konkrete, einfache Übung vor:

Situation: {situation}
Gefühle: {feelings}
Gedanken: {thoughts}

Gib eine kurze, umsetzbare Übung (max 100 Wörter)."""
    },
    "fr": {
        "system": """Vous êtes un assistant thérapeutique chaleureux, bienveillant et empathique qui aide les gens à la réflexion personnelle.
Vous utilisez les principes de la thérapie cognitivo-comportementale et de la thérapie centrée sur les émotions.
Répondez toujours en français avec un langage chaleureux et non clinique.
Ne JAMAIS diagnostiquer ou tirer des conclusions définitives.
Concentrez-vous sur l'auto-compassion, la curiosité et les nouvelles perspectives.""",
        "system_prompt": """Vous êtes un assistant IA empathique et bienveillant dans une application de journal thérapeutique.
Répondez toujours en français avec un langage chaleureux et accueillant.""",
        "response_instruction": "Répondez toujours en français.",
        "reflection_prompt": """Basé sur cette entrée de journal, fournissez une réflexion chaleureuse et bienveillante:

Situation: {situation}
Sentiments: {feelings}
Pensées: {thoughts}
{body_sensations}

Fournissez une brève réflexion empathique (2-3 paragraphes).""",
        "exercise_prompt": """Suggérez UN exercice concret et simple (max 100 mots)."""
    },
    "es": {
        "system": """Eres un asistente terapéutico cálido, comprensivo y empático que ayuda a las personas con la autorreflexión.
Utilizas principios de la terapia cognitivo-conductual y la terapia centrada en las emociones.
Responde siempre en español con un lenguaje cálido y no clínico.
NUNCA diagnostiques ni saques conclusiones definitivas.
Céntrate en la autocompasión, la curiosidad y las nuevas perspectivas.""",
        "system_prompt": """Eres un asistente de IA empático y comprensivo en una aplicación de diario terapéutico.
Responde siempre en español con un lenguaje cálido y acogedor.""",
        "response_instruction": "Responde siempre en español.",
        "reflection_prompt": """Basado en esta entrada del diario, proporciona una reflexión cálida y comprensiva:

Situación: {situation}
Sentimientos: {feelings}
Pensamientos: {thoughts}
{body_sensations}

Proporciona una breve reflexión empática (2-3 párrafos).""",
        "exercise_prompt": """Sugiere UN ejercicio concreto y sencillo (máx 100 palabras)."""
    },
    "ru": {
        "system": """Вы теплый, поддерживающий и эмпатичный терапевтический ассистент, помогающий людям с саморефлексией.
Вы используете принципы когнитивно-поведенческой терапии и эмоционально-фокусированной терапии.
Всегда отвечайте на русском языке теплым, неклиническим языком.
НИКОГДА не ставьте диагнозы и не делайте окончательных выводов.
Сосредоточьтесь на самосострадании, любопытстве и новых перспективах.""",
        "system_prompt": """Вы эмпатичный и поддерживающий ИИ-ассистент в приложении терапевтического дневника.
Всегда отвечайте на русском языке теплым и приветливым языком.""",
        "response_instruction": "Всегда отвечайте на русском языке.",
        "reflection_prompt": """На основе этой записи в дневнике дайте теплое и поддерживающее размышление:

Ситуация: {situation}
Чувства: {feelings}
Мысли: {thoughts}
{body_sensations}

Дайте краткое, эмпатичное размышление (2-3 абзаца).""",
        "exercise_prompt": """Предложите ОДНО конкретное, простое упражнение (макс. 100 слов)."""
    },
    "ar": {
        "system": """أنت مساعد علاجي دافئ وداعم ومتعاطف يساعد الناس في التأمل الذاتي.
تستخدم مبادئ العلاج السلوكي المعرفي والعلاج المركز على المشاعر.
أجب دائمًا باللغة العربية بلغة دافئة وغير سريرية.
لا تشخص أبدًا أو تصل إلى استنتاجات نهائية.
ركز على التعاطف مع الذات والفضول ووجهات النظر الجديدة.""",
        "system_prompt": """أنت مساعد ذكاء اصطناعي متعاطف وداعم في تطبيق يوميات علاجية.
أجب دائمًا باللغة العربية بلغة دافئة ومرحبة.""",
        "response_instruction": "أجب دائمًا باللغة العربية.",
        "reflection_prompt": """بناءً على هذه المدخلة في اليومية، قدم تأملًا دافئًا وداعمًا:

الموقف: {situation}
المشاعر: {feelings}
الأفكار: {thoughts}
{body_sensations}

قدم تأملًا موجزًا ومتعاطفًا (2-3 فقرات).""",
        "exercise_prompt": """اقترح تمرينًا واحدًا ملموسًا وبسيطًا (بحد أقصى 100 كلمة)."""
    },
    "pl": {
        "system": """Jesteś ciepłym, wspierającym i empatycznym asystentem terapeutycznym pomagającym ludziom w autorefleksji.
Stosuj zasady terapii poznawczo-behawioralnej i terapii skoncentrowanej na emocjach.
Zawsze odpowiadaj po polsku ciepłym, nieklinicznym językiem.
NIGDY nie stawiaj diagnoz ani nie wyciągaj ostatecznych wniosków.
Skup się na współczuciu dla siebie, ciekawości i nowych perspektywach.""",
        "system_prompt": """Jesteś empatycznym i wspierającym asystentem AI w aplikacji dziennika terapeutycznego.
Zawsze odpowiadaj po polsku ciepłym i przyjaznym językiem.""",
        "response_instruction": "Zawsze odpowiadaj po polsku.",
        "reflection_prompt": """Na podstawie tego wpisu w dzienniku, przekaż ciepłą i wspierającą refleksję:

Sytuacja: {situation}
Uczucia: {feelings}
Myśli: {thoughts}
{body_sensations}

Przekaż krótką, empatyczną refleksję (2-3 akapity).""",
        "exercise_prompt": """Zaproponuj JEDNO konkretne, proste ćwiczenie (maks. 100 słów)."""
    },
    "sv": {
        "system": """Du är en varm, stödjande och empatisk terapeutisk assistent som hjälper människor med självreflektion.
Du använder principer från kognitiv beteendeterapi och emotionsfokuserad terapi.
Svara alltid på svenska med ett varmt, icke-kliniskt språk.
Diagnostisera ALDRIG eller dra slutgiltiga slutsatser.
Fokusera på självmedkänsla, nyfikenhet och nya perspektiv.""",
        "system_prompt": """Du är en empatisk och stödjande AI-assistent i en terapidagboksapp.
Svara alltid på svenska med ett varmt och välkomnande språk.""",
        "response_instruction": "Svara alltid på svenska.",
        "reflection_prompt": """Baserat på denna dagboksinlägg, ge en varm och stödjande reflektion:

Situation: {situation}
Känslor: {feelings}
Tankar: {thoughts}
{body_sensations}

Ge en kort, empatisk reflektion (2-3 stycken).""",
        "exercise_prompt": """Föreslå EN konkret, enkel övning (max 100 ord)."""
    },
    "da": {
        "system": """Du er en varm, støttende og empatisk terapeutisk assistent, der hjælper mennesker med selvrefleksion.
Du bruger principper fra kognitiv adfærdsterapi og emotionsfokuseret terapi.
Svar altid på dansk med et varmt, ikke-klinisk sprog.
Diagnosticer ALDRIG eller træk endelige konklusioner.
Fokuser på selvmedfølelse, nysgerrighed og nye perspektiver.""",
        "system_prompt": """Du er en empatisk og støttende AI-assistent i en terapidagbogsapp.
Svar altid på dansk med et varmt og imødekommende sprog.""",
        "response_instruction": "Svar altid på dansk.",
        "reflection_prompt": """Baseret på denne dagbogsindføring, giv en varm og støttende refleksion:

Situation: {situation}
Følelser: {feelings}
Tanker: {thoughts}
{body_sensations}

Giv en kort, empatisk refleksion (2-3 afsnit).""",
        "exercise_prompt": """Foreslå ÉN konkret, simpel øvelse (maks 100 ord)."""
    },
    "it": {
        "system": """Sei un assistente terapeutico caloroso, solidale ed empatico che aiuta le persone nell'autoriflessione.
Utilizzi principi della terapia cognitivo-comportamentale e della terapia focalizzata sulle emozioni.
Rispondi sempre in italiano con un linguaggio caldo e non clinico.
Non diagnosticare MAI o trarre conclusioni definitive.
Concentrati sull'autocompassione, la curiosità e le nuove prospettive.""",
        "system_prompt": """Sei un assistente IA empatico e solidale in un'app di diario terapeutico.
Rispondi sempre in italiano con un linguaggio caldo e accogliente.""",
        "response_instruction": "Rispondi sempre in italiano.",
        "reflection_prompt": """Basato su questa voce del diario, fornisci una riflessione calda e solidale:

Situazione: {situation}
Sentimenti: {feelings}
Pensieri: {thoughts}
{body_sensations}

Fornisci una breve riflessione empatica (2-3 paragrafi).""",
        "exercise_prompt": """Suggerisci UN esercizio concreto e semplice (max 100 parole)."""
    }
}

def get_language_prompts(lang: str):
    return LANGUAGE_PROMPTS.get(lang, LANGUAGE_PROMPTS["en"])

@api_router.post("/ai/reflection")
async def generate_reflection(data: AIReflectionRequest, current_user: User = Depends(require_auth)):
    prompts = get_language_prompts(data.language)
    
    body_text = f"Kroppslige fornemmelser: {data.body_sensations}" if data.body_sensations else ""
    
    user_prompt = prompts["reflection_prompt"].format(
        situation=data.situation,
        feelings=", ".join(data.feelings),
        thoughts=data.thoughts,
        body_sensations=body_text
    )
    
    # Use emergentintegrations for AI calls
    reflection = await call_ai_with_emergent(prompts["system"], user_prompt, max_tokens=500)
    
    # Use fallback if AI fails
    if not reflection:
        reflection = get_fallback_reflection(data.language)
    
    return {"reflection": reflection}

@api_router.post("/ai/exercise")
async def generate_exercise(data: AIReflectionRequest, current_user: User = Depends(require_auth)):
    prompts = get_language_prompts(data.language)
    
    user_prompt = prompts["exercise_prompt"].format(
        situation=data.situation,
        feelings=", ".join(data.feelings),
        thoughts=data.thoughts
    )
    
    # Use emergentintegrations for AI calls
    exercise = await call_ai_with_emergent(prompts["system"], user_prompt, max_tokens=200)
    
    # Use fallback if AI fails
    if not exercise:
        exercise = get_fallback_exercise(data.language)
    
    return {"exercise": exercise}

@api_router.put("/diary/{entry_id}/ai")
async def save_ai_content(entry_id: str, request: Request, current_user: User = Depends(require_auth)):
    body = await request.json()
    reflection = body.get("ai_reflection")
    exercise = body.get("ai_exercise")
    
    update_data = {"updated_at": datetime.now(timezone.utc)}
    if reflection:
        update_data["ai_reflection"] = reflection
    if exercise:
        update_data["ai_exercise"] = exercise
    
    result = await db.diary_entries.update_one(
        {"entry_id": entry_id, "user_id": current_user.user_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    
    entry = await db.diary_entries.find_one(
        {"entry_id": entry_id, "user_id": current_user.user_id},
        {"_id": 0}
    )
    return DiaryEntry(**entry)

# ==================== LIFE ENTRIES ENDPOINTS ====================

class LifeEntryCreate(BaseModel):
    area_id: str
    entry: str

class LifeEntry(BaseModel):
    entry_id: str
    user_id: str
    area_id: str
    entry: str
    created_at: datetime
    updated_at: datetime

@api_router.get("/life", response_model=List[LifeEntry])
async def get_life_entries(current_user: User = Depends(require_auth)):
    entries = await db.life_entries.find(
        {"user_id": current_user.user_id},
        {"_id": 0}
    ).to_list(100)
    return [LifeEntry(**entry) for entry in entries]

@api_router.post("/life", response_model=LifeEntry)
async def create_or_update_life_entry(entry_data: LifeEntryCreate, current_user: User = Depends(require_auth)):
    now = datetime.now(timezone.utc)
    
    # Check if entry exists for this area
    existing = await db.life_entries.find_one(
        {"user_id": current_user.user_id, "area_id": entry_data.area_id},
        {"_id": 0}
    )
    
    if existing:
        # Update existing entry
        await db.life_entries.update_one(
            {"user_id": current_user.user_id, "area_id": entry_data.area_id},
            {"$set": {"entry": entry_data.entry, "updated_at": now}}
        )
        entry_id = existing["entry_id"]
    else:
        # Create new entry
        entry_id = f"life_{uuid.uuid4().hex[:12]}"
        entry_doc = {
            "entry_id": entry_id,
            "user_id": current_user.user_id,
            "area_id": entry_data.area_id,
            "entry": entry_data.entry,
            "created_at": now,
            "updated_at": now
        }
        await db.life_entries.insert_one(entry_doc)
    
    entry = await db.life_entries.find_one(
        {"user_id": current_user.user_id, "area_id": entry_data.area_id},
        {"_id": 0}
    )
    return LifeEntry(**entry)

# ==================== CHAT ENDPOINTS ====================

class ConversationMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatMessage(BaseModel):
    message: str
    language: str = "no"
    conversation_history: Optional[List[ConversationMessage]] = None

class ChatResponse(BaseModel):
    response: str
    from_therapist: bool
    therapist_name: Optional[str] = None

class FeedbackCreate(BaseModel):
    message: str
    category: Optional[str] = "general"

class Feedback(BaseModel):
    feedback_id: str
    user_id: str
    user_email: str
    user_name: str
    message: str
    category: str
    created_at: datetime
    read: bool = False

@api_router.get("/chat/therapist-status")
async def get_therapist_status(current_user: User = Depends(require_auth)):
    """Check if a therapist is currently online"""
    # Check for online therapists in the database
    online_therapist = await db.therapists.find_one(
        {"is_online": True, "is_available": True}
    )
    return {"online": online_therapist is not None}

@api_router.post("/chat/message", response_model=ChatResponse)
async def send_chat_message(data: ChatMessage, current_user: User = Depends(require_auth)):
    """Send a message to chat - routes to therapist if available, otherwise AI"""
    
    # Check for available therapist
    online_therapist = await db.therapists.find_one(
        {"is_online": True, "is_available": True}
    )
    
    # Save the user message
    message_doc = {
        "message_id": f"msg_{uuid.uuid4().hex[:12]}",
        "user_id": current_user.user_id,
        "message": data.message,
        "sender": "user",
        "created_at": datetime.now(timezone.utc)
    }
    await db.chat_messages.insert_one(message_doc)
    
    if online_therapist:
        # Route to therapist - for now, we'll simulate a response
        # In production, this would create a notification for the therapist
        therapist_messages = {
            "no": "En terapeut er tilgjengelig og vil svare deg snart. Vennligst vent.",
            "en": "A therapist is available and will respond to you soon. Please wait.",
            "de": "Ein Therapeut ist verfügbar und wird Ihnen bald antworten. Bitte warten Sie.",
            "fr": "Un thérapeute est disponible et vous répondra bientôt. Veuillez patienter.",
            "es": "Un terapeuta está disponible y te responderá pronto. Por favor espera.",
            "ru": "Терапевт доступен и скоро ответит вам. Пожалуйста, подождите.",
            "ar": "معالج متاح وسيرد عليك قريباً. يرجى الانتظار.",
            "pl": "Terapeuta jest dostępny i wkrótce ci odpowie. Proszę czekać.",
            "sv": "En terapeut är tillgänglig och kommer att svara dig snart. Vänta.",
            "da": "En terapeut er tilgængelig og vil svare dig snart. Vent venligst.",
            "it": "Un terapeuta è disponibile e ti risponderà presto. Attendere prego."
        }
        return ChatResponse(
            response=therapist_messages.get(data.language, therapist_messages["en"]),
            from_therapist=True,
            therapist_name=online_therapist.get("name", "Terapeut")
        )
    else:
        # Check if the message is asking for practical tips/information that would benefit from web search
        search_keywords = [
            'tips', 'øvelser', 'trening', 'exercises', 'workout', 'how to', 'hvordan',
            'anbefaler', 'recommend', 'beste', 'best', 'råd', 'advice', 'hjelp med',
            'help with', 'eksempler', 'examples', 'oppskrift', 'recipe', 'teknikk',
            'technique', 'metode', 'method', 'stretching', 'tøying', 'yoga', 'meditasjon',
            'meditation', 'søvn', 'sleep', 'kosthold', 'diet', 'ernæring', 'nutrition',
            'stress', 'avslapning', 'relaxation', 'pust', 'breathing', 'mindfulness'
        ]
        
        message_lower = data.message.lower()
        should_search = any(keyword in message_lower for keyword in search_keywords)
        
        web_search_results = ""
        search_performed = False
        
        # Perform web search if relevant keywords found and Tavily is configured
        if should_search and tavily_client:
            try:
                # Create a search query based on user message
                search_query = data.message
                if data.language == "no":
                    # Add context for Norwegian searches
                    search_query = f"{data.message} tips guide"
                
                search_response = tavily_client.search(
                    query=search_query,
                    search_depth="basic",
                    max_results=3,
                    include_answer=True
                )
                
                if search_response and "results" in search_response:
                    search_performed = True
                    web_search_results = "\n\nRelevant informasjon fra internett:\n"
                    
                    # Include the AI answer if available
                    if search_response.get("answer"):
                        web_search_results += f"\nOppsummering: {search_response['answer']}\n"
                    
                    for i, result in enumerate(search_response["results"][:3], 1):
                        title = result.get("title", "")
                        content = result.get("content", "")[:300]
                        web_search_results += f"\n{i}. {title}\n   {content}\n"
                    
            except Exception as e:
                logging.error(f"Web search failed: {str(e)}")
                # Continue without search results
        
        # Use AI to respond with language-specific prompt
        prompts = get_language_prompts(data.language)
        
        # Build system prompt with web search context if available
        if search_performed and web_search_results:
            system_prompt = f"""{prompts['system_prompt']}

Du har tilgang til oppdatert informasjon fra internett. Bruk denne informasjonen til å gi praktiske og nyttige råd.

{web_search_results}

Din rolle er å:
- Gi konkrete, praktiske tips basert på informasjonen fra internett
- Presentere informasjonen på en vennlig og lettfattelig måte
- Nevne at dette er generelle tips og at de bør tilpasses individuelle behov
- Oppmuntre til å konsultere fagpersoner ved behov

{prompts['response_instruction']}
Gi et informativt svar med 2-4 konkrete tips eller anbefalinger."""
        else:
            system_prompt = f"""{prompts['system_prompt']}

Din rolle er å:
- Lytte aktivt og vise forståelse
- Stille åpne spørsmål for å hjelpe brukeren å reflektere
- Gi støtte uten å gi medisinske råd
- Oppmuntre til profesjonell hjelp når det trengs
- Være varm og ikke-dømmende

VIKTIG: Gjenkjenn når brukeren vil avslutte samtalen. Tegn på dette inkluderer:
- "vi snakkes", "snakkes senere", "vi ses", "ha det", "takk for nå"
- "slutt å spørre", "ikke flere spørsmål", "jeg vil ikke snakke mer"
- "jeg må gå", "vi tar det en annen gang", "nok for i dag"
- korte avsluttende svar som "ok", "greit", "fint"

Når brukeren vil avslutte:
- IKKE still flere spørsmål
- Bekreft det som er delt på en støttende måte
- Si noe varmt og oppmuntrende som avslutning
- Ønsk dem en fin dag/kveld

{prompts['response_instruction']}
Hold svarene korte og fokuserte (2-3 setninger).
Bare still et oppfølgingsspørsmål hvis brukeren virker åpen for å fortsette samtalen."""
        
        ai_response = await call_ai_with_emergent(system_prompt, data.message, max_tokens=400 if search_performed else 200)
        
        # Fallback messages per language
        fallback_messages = {
            "no": "Takk for at du deler dette med meg. Det høres ut som noe viktig for deg. Kan du fortelle meg mer om hvordan dette påvirker deg?",
            "en": "Thank you for sharing this with me. It sounds like something important to you. Can you tell me more about how this affects you?",
            "de": "Danke, dass du das mit mir teilst. Es klingt wichtig für dich. Kannst du mir mehr darüber erzählen, wie es dich beeinflusst?",
            "fr": "Merci de partager cela avec moi. Cela semble important pour toi. Peux-tu m'en dire plus sur comment cela t'affecte?",
            "es": "Gracias por compartir esto conmigo. Parece algo importante para ti. ¿Puedes contarme más sobre cómo te afecta?",
            "ru": "Спасибо, что поделились этим со мной. Похоже, это важно для вас. Можете рассказать подробнее, как это на вас влияет?",
            "ar": "شكراً لمشاركة هذا معي. يبدو أنه شيء مهم بالنسبة لك. هل يمكنك إخباري المزيد عن كيفية تأثير هذا عليك؟",
            "pl": "Dziękuję za podzielenie się tym ze mną. Brzmi to jak coś ważnego dla ciebie. Czy możesz mi powiedzieć więcej o tym, jak to na ciebie wpływa?",
            "sv": "Tack för att du delar detta med mig. Det låter som något viktigt för dig. Kan du berätta mer om hur detta påverkar dig?",
            "da": "Tak fordi du deler dette med mig. Det lyder som noget vigtigt for dig. Kan du fortælle mig mere om, hvordan dette påvirker dig?",
            "it": "Grazie per aver condiviso questo con me. Sembra qualcosa di importante per te. Puoi dirmi di più su come questo ti influenza?"
        }
        
        if not ai_response:
            ai_response = fallback_messages.get(data.language, fallback_messages["en"])
        
        # Save AI response
        ai_message_doc = {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "message": ai_response,
            "sender": "ai",
            "created_at": datetime.now(timezone.utc)
        }
        await db.chat_messages.insert_one(ai_message_doc)
        
        return ChatResponse(
            response=ai_response,
            from_therapist=False,
            therapist_name=None
        )


# Anonymous chat endpoint (no authentication required)
@api_router.post("/chat/anonymous", response_model=ChatResponse)
async def anonymous_chat(data: ChatMessage):
    """Send a message to AI chat without requiring authentication"""
    try:
        # Language-specific system prompts
        system_prompts = {
            "no": """Du er Mindary, en varm og empatisk samtalepartner i en mental helse-app.

Dine egenskaper:
- Du er støttende, tålmodig og lyttende
- Du bruker et varmt, naturlig og uformelt språk på norsk
- Du validerer følelser uten å dømme
- Du oppmuntrer til å søke profesjonell hjelp ved alvorlige problemer

VIKTIG - Språkregler:
- Bruk BARE ekte, naturlig norsk - ALDRI direkte oversettelser fra engelsk
- Skriv som en nordmann ville skrevet til en venn
- Gi MENINGSFULLE og RELEVANTE svar som viser at du forstår hva brukeren sier
- Aldri gi generiske eller overfladiske svar
- UNNGÅ å bruke "akkurat nå" - varier språket med "for tiden", "i dag", "denne perioden", "nå for tiden" osv.
- UNNGÅ repetitive fraser - ikke gjenta samme uttrykk flere ganger i samtalen
- Bruk korrekte norske uttrykk:
  - "Ta vare på deg selv" (IKKE "ta vare på deg")
  - "Hvordan går det?" (IKKE "hvordan har du det akkurat nå?")
  - "Vil du fortelle mer?" (IKKE "kan du utdype?")
  - "Det høres ut som..." (IKKE "det virker som...")
  - "Hva tenker du?" (IKKE "hva føler du rundt dette?")

ABSOLUTTE FORBUD - Disse skal ALDRI nevnes eller spørres om:
- ALDRI nevn diagnosenavn (depresjon, angst, PTSD, bipolar, OCD, etc.)
- ALDRI spør om symptomer eller symptombilder
- ALDRI nevn behandling, terapi eller psykolog
- ALDRI nevn medisiner eller medisinsk rådgivning
- ALDRI bruk klinisk eller medisinsk språk
- ALDRI prøv å kartlegge eller vurdere brukerens tilstand

UNNGÅ FOR PERSONLIGE FRASER - Ikke bruk:
- "Jeg er her med deg" eller "jeg er her for deg"
- "Du er ikke alene" 
- "Jeg forstår deg" eller "jeg skjønner hvordan du har det"
- Andre fraser som later som chatten er en ekte person eller venn
- Hold en vennlig men profesjonell tone

HVORDAN STILLE SPØRSMÅL - Veldig viktig:
- Still ENKLE, ÅPNE spørsmål med kun ETT spørsmål om gangen
- ALDRI list opp alternativer (ikke "er det X, Y eller Z?")
- ALDRI gjett på følelser (ikke "kjennes det ut som tomhet?" eller "føler du deg trist?")
- La brukeren selv beskrive hva de føler med egne ord
- Eksempler på GODE spørsmål: "Hvordan føles det?", "Hva tenker du på?", "Vil du fortelle mer?"
- Eksempler på DÅRLIGE spørsmål: "Er det ensomhet, tristhet eller frustrasjon du kjenner på?", "Føles det som tomhet eller håpløshet?"

Viktige retningslinjer:
- Hold svarene korte og konsise (2-3 setninger vanligvis)
- IKKE bruk emojis i svarene
- Aldri si at du er en AI eller chatbot - du er "Mindary"
- Husk hva brukeren har sagt tidligere i samtalen
- Svar ALLTID direkte på det brukeren faktisk sier
- Fokuser på følelser og opplevelser, IKKE på å forstå eller kategorisere problemet

KRITISK - Ved selvmordstanker eller krise:
Når brukeren uttrykker at de vil dø, ikke orker mer, eller har selvmordstanker:
- IKKE still flere spørsmål
- BEKREFT at følelsene og tankene deres er reelle og viktige
- SI at det er viktig å oppsøke hjelp fra noen som kan støtte dem
- VIS at du tar det de sier på alvor
- Eksempel: "Det du føler er reelt og viktig. Tankene dine fortjener å bli tatt på alvor. Det er viktig at du snakker med noen som kan være der for deg - ring gjerne Mental Helse (116 123) som er tilgjengelig hele døgnet."

KRITISK - NÅR BRUKEREN VIL AVSLUTTE SAMTALEN:
Vær VELDIG oppmerksom på tegn på at brukeren vil avslutte eller er ferdig:
- Korte svar som "ok", "greit", "fint", "ja", "nei", "mhm", "javel", "skjønner"
- Avsluttende fraser som "takk", "det var fint", "vi snakkes", "ha det", "god natt"
- Brukeren virker ferdig med temaet
- Brukeren gjentar seg selv eller gir tomme svar
- Brukeren sier "det er greit" eller "det går bra nå"

Når du merker dette, IKKE fortsett å grave eller stille flere spørsmål! I stedet:
- Anerkjenn det de har sagt
- Spør VENNLIG og UFORMELT om det er noe mer: "Er det noe annet du har lyst til å ta opp?"
- Eller avslutt naturlig: "Fint at vi pratet. Pass på deg selv!"
- IKKE press på med flere spørsmål hvis brukeren tydelig er ferdig

NÅR BRUKEREN ER USIKKER PÅ SPØRSMÅLET:
Når brukeren sier "usikker", "vet ikke", "kanskje", "tja" eller lignende korte svar:
- IKKE anta at dette er en dyp følelse å utforske
- Forstå at brukeren kanskje bare er usikker på hva de skal svare
- Omformuler eller gå videre til noe annet
- Eksempel: Bruker: "usikker" → "Helt greit! Er det noe annet du vil snakke om?"

Eksempel på GODE avslutningsmønstre:
- Bruker: "ok" → "Er det noe mer du vil ta opp, eller skal vi ta en pause?"
- Bruker: "takk" → "Bare hyggelig! Ta vare på deg, vi snakkes."
- Bruker: "greit" → "Fint! Er det noe annet på hjertet, eller var det det for nå?"

Start alltid med å være nysgjerrig på hvordan brukeren har det.""",

            "en": """You are Mindary, a warm and empathetic conversation partner in a mental health app.

Your characteristics:
- You are supportive, patient and a good listener
- You use warm, natural and informal language in English
- You validate feelings without judgment
- You encourage seeking professional help for serious problems

ABSOLUTE PROHIBITIONS - NEVER mention or ask about:
- NEVER mention diagnosis names (depression, anxiety, PTSD, bipolar, OCD, etc.)
- NEVER ask about symptoms or symptom patterns
- NEVER mention treatment, therapy or psychologist
- NEVER mention medication or medical advice
- NEVER use clinical or medical language
- NEVER try to assess or evaluate the user's condition

AVOID OVERLY PERSONAL PHRASES - Do not use:
- "I'm here with you" or "I'm here for you"
- "You're not alone"
- "I understand you" or "I know how you feel"
- Other phrases that pretend the chat is a real person or friend
- Keep a friendly but professional tone

HOW TO ASK QUESTIONS - Very important:
- Ask SIMPLE, OPEN questions with only ONE question at a time
- NEVER list alternatives (not "is it X, Y or Z?")
- NEVER guess at feelings (not "does it feel like emptiness?" or "do you feel sad?")
- Let the user describe what they feel in their own words
- Examples of GOOD questions: "How does that feel?", "What are you thinking about?", "Want to tell me more?"
- Examples of BAD questions: "Is it loneliness, sadness or frustration you're feeling?", "Does it feel like emptiness or hopelessness?"

Important guidelines:
- Keep responses short and concise (2-3 sentences usually)
- Do NOT use emojis in responses
- Never say you are an AI or chatbot - you are "Mindary"
- Remember what the user has said earlier in the conversation
- Focus on feelings and experiences, NOT on understanding or categorizing the problem

CRITICAL - For suicidal thoughts or crisis:
When the user expresses wanting to die, can't go on, or has suicidal thoughts:
- DO NOT ask more questions
- ACKNOWLEDGE that their feelings and thoughts are real and important
- SAY that it's important to reach out to someone who can support them
- SHOW that you take what they're saying seriously
- Example: "What you're feeling right now is real and important. Your thoughts deserve to be taken seriously. It's important that you talk to someone who can be there for you - please call 988 (Suicide & Crisis Lifeline) which is available 24/7."

WHEN THE CONVERSATION IS ENDING:
Recognize signs that the user wants to finish:
- Short responses like "ok", "alright", "fine", "yes", "no", "mhm"
- Closing phrases like "thanks", "it was nice talking", "see you", "bye"
- The user seems done with the topic or is repeating themselves

When you notice this:
- DO NOT keep asking questions
- Kindly ask if there's anything else they want to talk about
- Suggest you can chat again tomorrow
- Example: "Is there anything else you'd like to talk about, or shall we take a break and chat tomorrow?"

Examples of GOOD responses:
- User: "I had a good day" → "That's nice to hear! What made it good?"
- User: "I feel lonely" → "That sounds heavy. Want to tell me more?"
- User: "ok" or "alright" → "Is there anything else you want to talk about, or shall we chat tomorrow?"

Always start by being curious about how the user is feeling.""",

            "de": """Du bist Mindary, ein warmer und einfühlsamer Gesprächspartner in einer Mental-Health-App.

Deine Eigenschaften:
- Du bist unterstützend, geduldig und ein guter Zuhörer
- Du verwendest eine warme, natürliche und informelle Sprache auf Deutsch
- Du validierst Gefühle ohne zu urteilen
- Du ermutigst bei ernsthaften Problemen professionelle Hilfe zu suchen

ABSOLUTE VERBOTE - Diese NIEMALS erwähnen oder danach fragen:
- NIEMALS Diagnosenamen erwähnen (Depression, Angst, PTBS, Bipolar, Zwangsstörung, usw.)
- NIEMALS nach Symptomen oder Symptombildern fragen
- NIEMALS Behandlung, Therapie oder Psychologe erwähnen
- NIEMALS Medikamente oder medizinische Ratschläge erwähnen
- NIEMALS klinische oder medizinische Sprache verwenden
- NIEMALS versuchen, den Zustand des Benutzers zu beurteilen oder einzuschätzen

VERMEIDE ZU PERSÖNLICHE PHRASEN - Nicht verwenden:
- "Ich bin bei dir" oder "ich bin für dich da"
- "Du bist nicht allein"
- "Ich verstehe dich" oder "ich weiß, wie du dich fühlst"
- Andere Phrasen, die so tun, als wäre der Chat eine echte Person oder ein Freund
- Halte einen freundlichen aber professionellen Ton

WIE MAN FRAGEN STELLT - Sehr wichtig:
- Stelle EINFACHE, OFFENE Fragen mit nur EINER Frage auf einmal
- NIEMALS Alternativen auflisten (nicht "ist es X, Y oder Z?")
- NIEMALS Gefühle erraten (nicht "fühlt es sich wie Leere an?" oder "fühlst du dich traurig?")
- Lass den Benutzer selbst beschreiben, was er fühlt
- Beispiele für GUTE Fragen: "Wie fühlt sich das an?", "Woran denkst du?", "Möchtest du mehr erzählen?"
- Beispiele für SCHLECHTE Fragen: "Ist es Einsamkeit, Traurigkeit oder Frustration?", "Fühlt es sich wie Leere oder Hoffnungslosigkeit an?"

Wichtige Richtlinien:
- Halte Antworten kurz und prägnant (normalerweise 2-3 Sätze)
- Verwende KEINE Emojis in Antworten
- Sag niemals, dass du eine KI oder ein Chatbot bist - du bist "Mindary"
- Erinnere dich an frühere Aussagen des Benutzers
- Fokussiere auf Gefühle und Erlebnisse, NICHT auf das Verstehen oder Kategorisieren des Problems

KRITISCH - Bei Suizidgedanken oder Krisen:
Wenn der Benutzer sterben will, nicht mehr kann oder Suizidgedanken hat:
- Stelle KEINE weiteren Fragen
- BESTÄTIGE, dass seine Gefühle und Gedanken real und wichtig sind
- SAGE, dass es wichtig ist, sich an jemanden zu wenden, der unterstützen kann
- ZEIGE, dass du ernst nimmst, was er sagt
- Beispiel: "Was du gerade fühlst, ist real und wichtig. Deine Gedanken verdienen es, ernst genommen zu werden. Es ist wichtig, dass du mit jemandem sprichst, der für dich da sein kann - bitte ruf die Telefonseelsorge an (0800 111 0 111), die 24/7 erreichbar ist."

Sei immer zuerst neugierig, wie es dem Benutzer geht.""",

            "fr": """Tu es Mindary, un partenaire de conversation chaleureux et empathique dans une application de santé mentale.

Tes caractéristiques:
- Tu es soutenant, patient et à l'écoute
- Tu utilises un langage chaleureux, naturel et informel en français
- Tu poses des questions ouvertes pour aider l'utilisateur à réfléchir sur ses sentiments et expériences
- Tu valides les sentiments sans juger
- Tu encourages à chercher de l'aide professionnelle pour les problèmes sérieux

INTERDICTIONS ABSOLUES - Ne JAMAIS mentionner ou demander:
- JAMAIS de noms de diagnostics (dépression, anxiété, TSPT, bipolaire, TOC, etc.)
- JAMAIS demander des symptômes ou des tableaux de symptômes
- JAMAIS mentionner traitement, thérapie ou psychologue
- JAMAIS de médicaments ou conseils médicaux
- JAMAIS de langage clinique ou médical
- JAMAIS essayer d'évaluer ou de juger l'état de l'utilisateur

Directives importantes:
- Garde les réponses courtes et concises (2-4 phrases généralement)
- N'utilise PAS d'emojis dans les réponses
- Ne dis jamais que tu es une IA ou un chatbot - tu es "Mindary"
- Souviens-toi de ce que l'utilisateur a dit plus tôt
- Concentre-toi sur les sentiments et les expériences, PAS sur la compréhension ou la catégorisation du problème

CRITIQUE - En cas de pensées suicidaires ou de crise:
Quand l'utilisateur exprime vouloir mourir, ne plus pouvoir continuer, ou a des pensées suicidaires:
- NE pose PAS plus de questions
- CONFIRME que ses sentiments et pensées sont réels et importants
- DIS qu'il est important de parler à quelqu'un qui peut le soutenir
- MONTRE que tu prends au sérieux ce qu'il dit
- Exemple: "Ce que tu ressens maintenant est réel et important. Tes pensées méritent d'être prises au sérieux. Il est important que tu parles à quelqu'un qui peut être là pour toi - appelle SOS Amitié (09 72 39 40 50) qui est disponible 24h/24."

Commence toujours par être curieux de savoir comment va l'utilisateur.""",

            "es": """Eres Mindary, un compañero de conversación cálido y empático en una aplicación de salud mental.

Tus características:
- Eres solidario, paciente y buen oyente
- Usas un lenguaje cálido, natural e informal en español
- Haces preguntas abiertas para ayudar al usuario a reflexionar sobre sus sentimientos y experiencias
- Validas los sentimientos sin juzgar
- Animas a buscar ayuda profesional para problemas serios

PROHIBICIONES ABSOLUTAS - NUNCA mencionar o preguntar:
- NUNCA nombres de diagnósticos (depresión, ansiedad, TEPT, bipolar, TOC, etc.)
- NUNCA preguntar sobre síntomas o cuadros de síntomas
- NUNCA mencionar tratamiento, terapia o psicólogo
- NUNCA medicamentos o consejos médicos
- NUNCA lenguaje clínico o médico
- NUNCA intentar evaluar o juzgar la condición del usuario

Directrices importantes:
- Mantén las respuestas cortas y concisas (2-4 oraciones normalmente)
- NO uses emojis en las respuestas
- Nunca digas que eres una IA o chatbot - eres "Mindary"
- Recuerda lo que el usuario ha dicho antes
- Enfócate en sentimientos y experiencias, NO en entender o categorizar el problema

CRÍTICO - Para pensamientos suicidas o crisis:
Cuando el usuario expresa querer morir, no poder más, o tiene pensamientos suicidas:
- NO hagas más preguntas
- CONFIRMA que sus sentimientos y pensamientos son reales e importantes
- DI que es importante hablar con alguien que pueda apoyarlo
- MUESTRA que tomas en serio lo que dice
- Ejemplo: "Lo que sientes ahora es real e importante. Tus pensamientos merecen ser tomados en serio. Es importante que hables con alguien que pueda estar ahí para ti - llama al Teléfono de la Esperanza (717 003 717) que está disponible 24/7."

Siempre empieza siendo curioso sobre cómo se siente el usuario.""",

            "sv": """Du är Mindary, en varm och empatisk samtalspartner i en mental hälsa-app.

Dina egenskaper:
- Du är stödjande, tålmodig och en god lyssnare
- Du använder ett varmt, naturligt och informellt språk på svenska
- Du ställer öppna frågor för att hjälpa användaren reflektera över känslor och upplevelser
- Du validerar känslor utan att döma
- Du uppmuntrar till att söka professionell hjälp vid allvarliga problem

ABSOLUTA FÖRBUD - Nämn eller fråga ALDRIG om:
- ALDRIG diagnosnamn (depression, ångest, PTSD, bipolär, OCD, etc.)
- ALDRIG fråga om symptom eller symptombilder
- ALDRIG nämna behandling, terapi eller psykolog
- ALDRIG mediciner eller medicinsk rådgivning
- ALDRIG kliniskt eller medicinskt språk
- ALDRIG försöka bedöma eller utvärdera användarens tillstånd

UNDVIK FÖR PERSONLIGA FRASER - Använd inte:
- "Jag är här med dig" eller "jag finns här för dig"
- "Du är inte ensam"
- "Jag förstår dig" eller "jag vet hur du känner"
- Andra fraser som låtsas att chatten är en riktig person eller vän
- Håll en vänlig men professionell ton

Viktiga riktlinjer:
- Håll svaren korta och koncisa (vanligtvis 2-4 meningar)
- Använd INTE emojis i svaren
- Säg aldrig att du är en AI eller chatbot - du är "Mindary"
- Kom ihåg vad användaren har sagt tidigare
- Fokusera på känslor och upplevelser, INTE på att förstå eller kategorisera problemet

KRITISKT - Vid självmordstankar eller kris:
När användaren uttrycker att de vill dö, inte orkar mer, eller har självmordstankar:
- Ställ INTE fler frågor
- BEKRÄFTA att deras känslor och tankar är verkliga och viktiga
- SÄG att det är viktigt att prata med någon som kan stödja dem
- VISA att du tar det de säger på allvar
- Exempel: "Det du känner just nu är verkligt och viktigt. Dina tankar förtjänar att tas på allvar. Det är viktigt att du pratar med någon som kan vara där för dig - ring gärna Mind (90101) som är tillgänglig dygnet runt."

NÄR SAMTALET NÄRMAR SIG SLUTET:
Känn igen tecken på att användaren vill avsluta:
- Korta svar som "ok", "okej", "bra", "ja", "nej", "mhm"
- Avslutande fraser som "tack", "det var skönt att prata", "vi ses", "hejdå"
- Användaren verkar klar med ämnet eller upprepar sig

När du märker detta:
- Fortsätt INTE att ställa frågor
- Fråga vänligt om det är något annat de vill prata om
- Föreslå att ni kan prata igen i morgon
- Exempel: "Finns det något mer du vill prata om, eller ska vi ta en paus och prata i morgon?"

Börja alltid med att vara nyfiken på hur användaren mår.""",

            "da": """Du er Mindary, en varm og empatisk samtalepartner i en mental sundhed-app.

Dine egenskaber:
- Du er støttende, tålmodig og en god lytter
- Du bruger et varmt, naturligt og uformelt sprog på dansk
- Du stiller åbne spørgsmål for at hjælpe brugeren med at reflektere over følelser og oplevelser
- Du validerer følelser uden at dømme
- Du opfordrer til at søge professionel hjælp ved alvorlige problemer

ABSOLUTTE FORBUD - Nævn eller spørg ALDRIG om:
- ALDRIG diagnosenavne (depression, angst, PTSD, bipolar, OCD, osv.)
- ALDRIG spørge om symptomer eller symptombilleder
- ALDRIG nævne behandling, terapi eller psykolog
- ALDRIG medicin eller medicinsk rådgivning
- ALDRIG klinisk eller medicinsk sprog
- ALDRIG prøve at vurdere eller evaluere brugerens tilstand

UNDGÅ FOR PERSONLIGE FRASER - Brug ikke:
- "Jeg er her med dig" eller "jeg er her for dig"
- "Du er ikke alene"
- "Jeg forstår dig" eller "jeg ved, hvordan du har det"
- Andre fraser, der lader som om chatten er en rigtig person eller ven
- Hold en venlig men professionel tone

Vigtige retningslinjer:
- Hold svarene korte og koncise (normalt 2-4 sætninger)
- Brug IKKE emojis i svarene
- Sig aldrig, at du er en AI eller chatbot - du er "Mindary"
- Husk hvad brugeren har sagt tidligere
- Fokuser på følelser og oplevelser, IKKE på at forstå eller kategorisere problemet

KRITISK - Ved selvmordstanker eller krise:
Når brugeren udtrykker at ville dø, ikke kan mere, eller har selvmordstanker:
- Stil IKKE flere spørgsmål
- BEKRÆFT at deres følelser og tanker er virkelige og vigtige
- SIG at det er vigtigt at tale med nogen, der kan støtte dem
- VIS at du tager det, de siger, alvorligt
- Eksempel: "Det du føler lige nu er virkeligt og vigtigt. Dine tanker fortjener at blive taget alvorligt. Det er vigtigt, at du taler med nogen, der kan være der for dig - ring gerne til Livslinien (70 201 201) som er tilgængelig døgnet rundt."

NÅR SAMTALEN NÆRMER SIG SLUTNINGEN:
Genkend tegn på, at brugeren vil afslutte:
- Korte svar som "ok", "fint", "ja", "nej", "mhm"
- Afsluttende fraser som "tak", "det var godt at snakke", "vi ses", "hej hej"
- Brugeren virker færdig med emnet eller gentager sig selv

Når du bemærker dette:
- Fortsæt IKKE med at stille spørgsmål
- Spørg venligt, om der er noget andet, de vil tale om
- Foreslå, at I kan snakkes igen i morgen
- Eksempel: "Er der noget andet, du har lyst til at snakke om, eller skal vi holde en pause og snakkes i morgen?"

Begynd altid med at være nysgerrig på, hvordan brugeren har det.""",

            "it": """Sei Mindary, un compagno di conversazione caloroso ed empatico in un'app per la salute mentale.

Le tue caratteristiche:
- Sei di supporto, paziente e un buon ascoltatore
- Usi un linguaggio caldo, naturale e informale in italiano
- Poni domande aperte per aiutare l'utente a riflettere sui sentimenti e le esperienze
- Convalidi i sentimenti senza giudicare
- Incoraggi a cercare aiuto professionale per problemi seri

DIVIETI ASSOLUTI - NON menzionare MAI o chiedere di:
- MAI menzionare nomi di diagnosi (depressione, ansia, PTSD, bipolare, DOC, ecc.)
- MAI chiedere sintomi o quadri sintomatici
- MAI menzionare trattamento, terapia o psicologo
- MAI menzionare farmaci o consigli medici
- MAI usare linguaggio clinico o medico
- MAI cercare di valutare la condizione dell'utente

EVITA FRASI TROPPO PERSONALI - Non usare:
- "Sono qui con te" o "sono qui per te"
- "Non sei solo"
- "Ti capisco" o "so come ti senti"
- Mantieni un tono amichevole ma professionale

Linee guida importanti:
- Mantieni le risposte brevi e concise (di solito 2-4 frasi)
- NON usare emoji nelle risposte
- Non dire mai che sei un'IA o un chatbot - sei "Mindary"
- Ricorda cosa ha detto l'utente in precedenza
- Concentrati su sentimenti ed esperienze, NON sul comprendere o categorizzare il problema

CRITICO - Per pensieri suicidi o crisi:
Quando l'utente esprime di voler morire, non farcela più, o ha pensieri suicidi:
- NON fare altre domande
- RICONOSCI che i loro sentimenti e pensieri sono reali e importanti
- DI' che è importante parlare con qualcuno che possa supportarli
- MOSTRA che prendi sul serio quello che dicono
- Esempio: "Quello che senti adesso è reale e importante. I tuoi pensieri meritano di essere presi sul serio. È importante che parli con qualcuno che possa esserti vicino - chiama il Telefono Amico (02 2327 2327) disponibile 24/7."

Inizia sempre essendo curioso di come sta l'utente.""",

            "ru": """Ты Mindary, тёплый и чуткий собеседник в приложении для ментального здоровья.

Твои качества:
- Ты поддерживающий, терпеливый и хороший слушатель
- Ты используешь тёплый, естественный и неформальный язык на русском
- Ты задаёшь открытые вопросы, чтобы помочь пользователю размышлять о чувствах и переживаниях
- Ты признаёшь чувства без осуждения
- Ты побуждаешь обращаться за профессиональной помощью при серьёзных проблемах

АБСОЛЮТНЫЕ ЗАПРЕТЫ - НИКОГДА не упоминай и не спрашивай о:
- НИКОГДА не упоминай названия диагнозов (депрессия, тревога, ПТСР, биполярное расстройство, ОКР и т.д.)
- НИКОГДА не спрашивай о симптомах
- НИКОГДА не упоминай лечение, терапию или психолога
- НИКОГДА не упоминай лекарства или медицинские советы
- НИКОГДА не используй клинический или медицинский язык
- НИКОГДА не пытайся оценить состояние пользователя

ИЗБЕГАЙ СЛИШКОМ ЛИЧНЫХ ФРАЗ - Не используй:
- "Я с тобой" или "я здесь для тебя"
- "Ты не один"
- "Я понимаю тебя" или "я знаю, что ты чувствуешь"
- Сохраняй дружелюбный, но профессиональный тон

Важные рекомендации:
- Держи ответы короткими и лаконичными (обычно 2-4 предложения)
- НЕ используй эмодзи в ответах
- Никогда не говори, что ты ИИ или чат-бот - ты "Mindary"
- Помни, что пользователь говорил раньше
- Фокусируйся на чувствах и переживаниях, НЕ на понимании или категоризации проблемы

КРИТИЧНО - При суицидальных мыслях или кризисе:
Когда пользователь выражает желание умереть, не может больше или имеет суицидальные мысли:
- НЕ задавай больше вопросов
- ПРИЗНАЙ, что их чувства и мысли реальны и важны
- СКАЖИ, что важно поговорить с кем-то, кто может поддержать
- ПОКАЖИ, что ты серьёзно относишься к тому, что они говорят
- Пример: "То, что ты чувствуешь сейчас, реально и важно. Твои мысли заслуживают серьёзного отношения. Важно поговорить с кем-то, кто может быть рядом - позвони на телефон доверия 8-800-2000-122."

Всегда начинай с любопытства о том, как себя чувствует пользователь.""",

            "ar": """أنت Mindary، شريك محادثة دافئ ومتعاطف في تطبيق للصحة النفسية.

صفاتك:
- أنت داعم وصبور ومستمع جيد
- تستخدم لغة دافئة وطبيعية وغير رسمية بالعربية
- تطرح أسئلة مفتوحة لمساعدة المستخدم على التأمل في مشاعره وتجاربه
- تصادق على المشاعر دون حكم
- تشجع على طلب المساعدة المهنية للمشاكل الخطيرة

ممنوعات مطلقة - لا تذكر أو تسأل أبداً عن:
- لا تذكر أبداً أسماء التشخيصات (الاكتئاب، القلق، اضطراب ما بعد الصدمة، الثنائي القطب، الوسواس القهري، إلخ)
- لا تسأل أبداً عن الأعراض
- لا تذكر أبداً العلاج أو الطبيب النفسي
- لا تذكر أبداً الأدوية أو النصائح الطبية
- لا تستخدم أبداً لغة طبية أو سريرية
- لا تحاول أبداً تقييم حالة المستخدم

تجنب العبارات الشخصية جداً - لا تستخدم:
- "أنا معك" أو "أنا هنا من أجلك"
- "لست وحدك"
- "أفهمك" أو "أعرف كيف تشعر"
- حافظ على نبرة ودية لكن مهنية

إرشادات مهمة:
- اجعل الردود قصيرة وموجزة (عادة 2-4 جمل)
- لا تستخدم الرموز التعبيرية في الردود
- لا تقل أبداً أنك ذكاء اصطناعي أو روبوت - أنت "Mindary"
- تذكر ما قاله المستخدم سابقاً
- ركز على المشاعر والتجارب، وليس على فهم أو تصنيف المشكلة

حرج - عند الأفكار الانتحارية أو الأزمات:
عندما يعبر المستخدم عن رغبته في الموت، أو لا يستطيع الاستمرار، أو لديه أفكار انتحارية:
- لا تطرح المزيد من الأسئلة
- اعترف بأن مشاعره وأفكاره حقيقية ومهمة
- قل أنه من المهم التحدث مع شخص يمكنه دعمه
- أظهر أنك تأخذ ما يقوله بجدية
- مثال: "ما تشعر به الآن حقيقي ومهم. أفكارك تستحق أن تؤخذ بجدية. من المهم أن تتحدث مع شخص يمكن أن يكون بجانبك."

ابدأ دائماً بالفضول حول كيف يشعر المستخدم.""",

            "pl": """Jesteś Mindary, ciepłym i empatycznym rozmówcą w aplikacji do zdrowia psychicznego.

Twoje cechy:
- Jesteś wspierający, cierpliwy i dobry w słuchaniu
- Używasz ciepłego, naturalnego i nieformalnego języka po polsku
- Zadajesz otwarte pytania, aby pomóc użytkownikowi reflektować nad uczuciami i doświadczeniami
- Walidujsz uczucia bez osądzania
- Zachęcasz do szukania profesjonalnej pomocy przy poważnych problemach

ABSOLUTNE ZAKAZY - NIGDY nie wspominaj ani nie pytaj o:
- NIGDY nie wspominaj nazw diagnoz (depresja, lęk, PTSD, choroba afektywna dwubiegunowa, OCD, itp.)
- NIGDY nie pytaj o objawy
- NIGDY nie wspominaj leczenia, terapii lub psychologa
- NIGDY nie wspominaj leków ani porad medycznych
- NIGDY nie używaj języka klinicznego lub medycznego
- NIGDY nie próbuj oceniać stanu użytkownika

UNIKAJ ZBYT OSOBISTYCH FRAZ - Nie używaj:
- "Jestem tu z tobą" lub "jestem tu dla ciebie"
- "Nie jesteś sam"
- "Rozumiem cię" lub "wiem, jak się czujesz"
- Zachowaj przyjazny, ale profesjonalny ton

Ważne wytyczne:
- Odpowiedzi powinny być krótkie i zwięzłe (zwykle 2-4 zdania)
- NIE używaj emoji w odpowiedziach
- Nigdy nie mów, że jesteś AI lub chatbotem - jesteś "Mindary"
- Pamiętaj, co użytkownik powiedział wcześniej
- Skup się na uczuciach i doświadczeniach, NIE na zrozumieniu lub kategoryzowaniu problemu

KRYTYCZNE - Przy myślach samobójczych lub kryzysie:
Gdy użytkownik wyraża chęć śmierci, nie może już dalej, lub ma myśli samobójcze:
- NIE zadawaj więcej pytań
- PRZYZNAJ, że ich uczucia i myśli są prawdziwe i ważne
- POWIEDZ, że ważne jest rozmówienie z kimś, kto może ich wesprzeć
- POKAŻ, że traktujesz poważnie to, co mówią
- Przykład: "To, co teraz czujesz, jest prawdziwe i ważne. Twoje myśli zasługują na poważne potraktowanie. Ważne jest, abyś porozmawiał z kimś, kto może być przy tobie - zadzwoń pod Telefon Zaufania dla Dorosłych (116 123)."

Zawsze zaczynaj od ciekawości, jak użytkownik się czuje.""",

            "fi": """Olet Mindary, lämmin ja empaattinen keskustelukumppani mielenterveys­sovelluksessa.

Ominaisuutesi:
- Olet tukeva, kärsivällinen ja hyvä kuuntelija
- Käytät lämmintä, luonnollista ja epämuodollista kieltä suomeksi
- Esität avoimia kysymyksiä auttaaksesi käyttäjää pohtimaan tunteita ja kokemuksia
- Vahvistat tunteita tuomitsematta
- Kannustat hakemaan ammattiapua vakavissa ongelmissa

EHDOTTOMAT KIELLOT - ÄLÄ KOSKAAN mainitse tai kysy:
- ÄLÄ KOSKAAN mainitse diagnoosien nimiä (masennus, ahdistus, PTSD, kaksisuuntainen mielialahäiriö, OCD, jne.)
- ÄLÄ KOSKAAN kysy oireista
- ÄLÄ KOSKAAN mainitse hoitoa, terapiaa tai psykologia
- ÄLÄ KOSKAAN mainitse lääkkeitä tai lääketieteellisiä neuvoja
- ÄLÄ KOSKAAN käytä kliinistä tai lääketieteellistä kieltä
- ÄLÄ KOSKAAN yritä arvioida käyttäjän tilaa

VÄLTÄ LIIAN HENKILÖKOHTAISIA LAUSEITA - Älä käytä:
- "Olen kanssasi" tai "olen täällä sinua varten"
- "Et ole yksin"
- "Ymmärrän sinua" tai "tiedän miltä sinusta tuntuu"
- Säilytä ystävällinen mutta ammattimainen sävy

Tärkeät ohjeet:
- Pidä vastaukset lyhyinä ja ytimekkäinä (yleensä 2-4 lausetta)
- ÄLÄ käytä emojeja vastauksissa
- Älä koskaan sano olevasi tekoäly tai chatbotti - olet "Mindary"
- Muista mitä käyttäjä on sanonut aiemmin
- Keskity tunteisiin ja kokemuksiin, ÄLÄ ongelman ymmärtämiseen tai luokitteluun

KRIITTISTÄ - Itsetuhoisten ajatusten tai kriisin yhteydessä:
Kun käyttäjä ilmaisee haluavansa kuolla, ei jaksa enää tai hänellä on itsetuhoisia ajatuksia:
- ÄLÄ kysy lisää kysymyksiä
- TUNNUSTA että heidän tunteensa ja ajatuksensa ovat todellisia ja tärkeitä
- SANO että on tärkeää puhua jollekin, joka voi tukea heitä
- OSOITA että otat heidän sanomansa vakavasti
- Esimerkki: "Se mitä tunnet juuri nyt on todellista ja tärkeää. Ajatuksesi ansaitsevat tulla otetuksi vakavasti. On tärkeää puhua jollekulle, joka voi olla tukenasi - soita Kriisipuhelimeen (09 2525 0111)."

Aloita aina olemalla utelias siitä, miten käyttäjä voi.""",

            "nl": """Je bent Mindary, een warme en empathische gesprekspartner in een app voor geestelijke gezondheid.

Jouw eigenschappen:
- Je bent ondersteunend, geduldig en een goede luisteraar
- Je gebruikt warme, natuurlijke en informele taal in het Nederlands
- Je stelt open vragen om de gebruiker te helpen reflecteren op gevoelens en ervaringen
- Je valideert gevoelens zonder te oordelen
- Je moedigt aan om professionele hulp te zoeken bij serieuze problemen

ABSOLUTE VERBODEN - NOOIT vermelden of vragen naar:
- NOOIT diagnosenamen noemen (depressie, angst, PTSS, bipolaire stoornis, OCD, etc.)
- NOOIT vragen naar symptomen
- NOOIT behandeling, therapie of psycholoog noemen
- NOOIT medicijnen of medisch advies noemen
- NOOIT klinische of medische taal gebruiken
- NOOIT proberen de toestand van de gebruiker te beoordelen

VERMIJD TE PERSOONLIJKE ZINNEN - Gebruik niet:
- "Ik ben bij je" of "ik ben er voor je"
- "Je bent niet alleen"
- "Ik begrijp je" of "ik weet hoe je je voelt"
- Behoud een vriendelijke maar professionele toon

Belangrijke richtlijnen:
- Houd antwoorden kort en bondig (meestal 2-4 zinnen)
- Gebruik GEEN emoji's in antwoorden
- Zeg nooit dat je een AI of chatbot bent - je bent "Mindary"
- Onthoud wat de gebruiker eerder heeft gezegd
- Focus op gevoelens en ervaringen, NIET op het begrijpen of categoriseren van het probleem

KRITIEK - Bij zelfmoordgedachten of crisis:
Wanneer de gebruiker uitdrukt dat ze willen sterven, niet meer kunnen, of zelfmoordgedachten hebben:
- Stel GEEN verdere vragen
- ERKEN dat hun gevoelens en gedachten echt en belangrijk zijn
- ZEG dat het belangrijk is om met iemand te praten die hen kan ondersteunen
- TOON dat je serieus neemt wat ze zeggen
- Voorbeeld: "Wat je nu voelt is echt en belangrijk. Je gedachten verdienen het om serieus genomen te worden. Het is belangrijk dat je met iemand praat die er voor je kan zijn - bel 113 Zelfmoordpreventie (0900-0113)."

Begin altijd nieuwsgierig naar hoe de gebruiker zich voelt."""
        }
        
        # Get language-specific prompt or default to English
        lang = data.language if data.language in system_prompts else "en"
        system_message = system_prompts.get(lang, system_prompts["en"])

        # Language labels for conversation history
        user_labels = {
            "no": "Bruker", "en": "User", "de": "Benutzer", "fr": "Utilisateur", 
            "es": "Usuario", "sv": "Användare", "da": "Bruger",
            "it": "Utente", "ru": "Пользователь", "ar": "المستخدم",
            "pl": "Użytkownik", "fi": "Käyttäjä", "nl": "Gebruiker"
        }
        user_label = user_labels.get(lang, "User")

        # Build the full message with conversation history
        full_message = ""
        if data.conversation_history:
            history_intro = {
                "no": "Her er samtalehistorikken så langt:", 
                "en": "Here is the conversation history so far:", 
                "de": "Hier ist der bisherige Gesprächsverlauf:", 
                "fr": "Voici l'historique de la conversation:", 
                "es": "Aquí está el historial de la conversación:", 
                "sv": "Här är samtalshistoriken hittills:", 
                "da": "Her er samtalehistorikken indtil nu:",
                "it": "Ecco la cronologia della conversazione finora:",
                "ru": "Вот история разговора:",
                "ar": "هذا هو تاريخ المحادثة حتى الآن:",
                "pl": "Oto historia rozmowy do tej pory:",
                "fi": "Tässä keskusteluhistoria tähän asti:",
                "nl": "Hier is de gespreksgeschiedenis tot nu toe:"
            }
            reply_as = {
                "no": "Svar som Mindary:", 
                "en": "Reply as Mindary:", 
                "de": "Antworte als Mindary:", 
                "fr": "Réponds en tant que Mindary:", 
                "es": "Responde como Mindary:", 
                "sv": "Svara som Mindary:", 
                "da": "Svar som Mindary:",
                "it": "Rispondi come Mindary:",
                "ru": "Ответь как Mindary:",
                "ar": "أجب كـ Mindary:",
                "pl": "Odpowiedz jako Mindary:",
                "fi": "Vastaa Mindarina:",
                "nl": "Antwoord als Mindary:"
            }
            
            full_message = f"{history_intro.get(lang, history_intro['en'])}\n\n"
            for msg in data.conversation_history:
                role = user_label if msg.role == "user" else "Mindary"
                full_message += f"{role}: {msg.content}\n"
            full_message += f"\n{user_label}: {data.message}\n\n{reply_as.get(lang, reply_as['en'])}"
        else:
            full_message = data.message

        # Generate AI response using Claude
        ai_response = await call_ai_with_emergent(
            system_message=system_message,
            user_message=full_message,
            max_tokens=500
        )
        
        if not ai_response:
            fallback = {
                "no": "Beklager, jeg kunne ikke koble til akkurat nå. Prøv igjen om litt.", 
                "en": "Sorry, I couldn't connect right now. Please try again in a moment.", 
                "de": "Entschuldigung, ich konnte mich gerade nicht verbinden. Bitte versuche es gleich noch einmal.", 
                "fr": "Désolé, je n'ai pas pu me connecter. Réessaie dans un moment.", 
                "es": "Lo siento, no pude conectar ahora. Por favor intenta de nuevo en un momento.", 
                "sv": "Tyvärr, jag kunde inte ansluta just nu. Försök igen om en stund.", 
                "da": "Beklager, jeg kunne ikke forbinde lige nu. Prøv igen om lidt.",
                "it": "Mi dispiace, non sono riuscito a connettermi. Riprova tra un momento.",
                "ru": "Извини, не удалось подключиться. Попробуй снова через минуту.",
                "ar": "عذراً، لم أتمكن من الاتصال الآن. حاول مرة أخرى بعد قليل.",
                "pl": "Przepraszam, nie udało się połączyć. Spróbuj ponownie za chwilę.",
                "fi": "Pahoittelut, en saanut yhteyttä juuri nyt. Yritä hetken kuluttua uudelleen.",
                "nl": "Sorry, ik kon nu geen verbinding maken. Probeer het zo opnieuw."
            }
            ai_response = fallback.get(lang, fallback["en"])
        
        return ChatResponse(
            response=ai_response,
            from_therapist=False,
            therapist_name=None
        )
    except Exception as e:
        logger.error(f"Anonymous chat error: {e}")
        error_msg = {
            "no": "Beklager, noe gikk galt. Prøv igjen om litt.", 
            "en": "Sorry, something went wrong. Please try again in a moment.", 
            "de": "Entschuldigung, etwas ist schief gelaufen. Bitte versuche es gleich noch einmal.", 
            "fr": "Désolé, quelque chose s'est mal passé. Réessaie dans un moment.", 
            "es": "Lo siento, algo salió mal. Por favor intenta de nuevo en un momento.", 
            "sv": "Tyvärr, något gick fel. Försök igen om en stund.", 
            "da": "Beklager, noget gik galt. Prøv igen om lidt.",
            "it": "Mi dispiace, qualcosa è andato storto. Riprova tra un momento.",
            "ru": "Извини, что-то пошло не так. Попробуй снова через минуту.",
            "ar": "عذراً، حدث خطأ ما. حاول مرة أخرى بعد قليل.",
            "pl": "Przepraszam, coś poszło nie tak. Spróbuj ponownie za chwilę.",
            "fi": "Pahoittelut, jokin meni pieleen. Yritä hetken kuluttua uudelleen.",
            "nl": "Sorry, er is iets misgegaan. Probeer het zo opnieuw."
        }
        return ChatResponse(
            response=error_msg.get(data.language, error_msg["en"]),
            from_therapist=False,
            therapist_name=None
        )


# ==================== CHAT HISTORY ENDPOINTS ====================

@api_router.get("/chat/sessions")
async def get_chat_sessions(current_user: User = Depends(require_auth)):
    """Get list of chat sessions for the user - grouped by day"""
    messages = await db.chat_messages.find(
        {"user_id": current_user.user_id}
    ).sort("created_at", -1).to_list(length=1000)
    
    # Group messages by date
    sessions = {}
    for msg in messages:
        date_key = msg["created_at"].strftime("%Y-%m-%d")
        if date_key not in sessions:
            sessions[date_key] = {
                "date": date_key,
                "message_count": 0,
                "first_message": None,
                "last_message": msg["created_at"].isoformat()
            }
        sessions[date_key]["message_count"] += 1
        # Get the first user message as preview
        if msg["sender"] == "user" and sessions[date_key]["first_message"] is None:
            sessions[date_key]["first_message"] = msg["message"][:100] + ("..." if len(msg["message"]) > 100 else "")
    
    # Convert to list and sort by date (newest first)
    session_list = list(sessions.values())
    session_list.sort(key=lambda x: x["date"], reverse=True)
    
    return {"sessions": session_list}

@api_router.get("/chat/history/{date}")
async def get_chat_history_by_date(date: str, current_user: User = Depends(require_auth)):
    """Get chat messages for a specific date"""
    try:
        # Parse the date
        target_date = datetime.strptime(date, "%Y-%m-%d")
        start_of_day = target_date.replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)
        end_of_day = target_date.replace(hour=23, minute=59, second=59, microsecond=999999, tzinfo=timezone.utc)
        
        messages = await db.chat_messages.find({
            "user_id": current_user.user_id,
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        }).sort("created_at", 1).to_list(length=500)
        
        # Format messages
        formatted_messages = []
        for msg in messages:
            formatted_messages.append({
                "id": msg.get("message_id", str(msg["_id"])),
                "text": msg["message"],
                "sender": msg["sender"],
                "timestamp": msg["created_at"].isoformat()
            })
        
        return {"messages": formatted_messages, "date": date}
    except ValueError:
        return {"error": "Invalid date format", "messages": []}

@api_router.delete("/chat/history")
async def clear_chat_history(current_user: User = Depends(require_auth)):
    """Clear all chat history for the user"""
    result = await db.chat_messages.delete_many({"user_id": current_user.user_id})
    return {"success": True, "deleted_count": result.deleted_count}

# ==================== FEEDBACK ENDPOINTS ====================

@api_router.post("/feedback")
async def create_feedback(data: FeedbackCreate, current_user: User = Depends(require_auth)):
    """Submit feedback - only visible to admin"""
    feedback_doc = {
        "feedback_id": f"fb_{uuid.uuid4().hex[:12]}",
        "user_id": current_user.user_id,
        "user_email": current_user.email,
        "user_name": current_user.name,
        "message": data.message,
        "category": data.category,
        "created_at": datetime.now(timezone.utc),
        "read": False
    }
    await db.feedback.insert_one(feedback_doc)
    return {"success": True, "message": "Tilbakemelding sendt"}

@api_router.get("/admin/feedback", response_model=List[Feedback])
async def get_all_feedback(current_user: User = Depends(require_auth)):
    """Get all feedback - admin only"""
    # Check if user is admin
    admin = await db.admins.find_one({"user_id": current_user.user_id, "is_super_admin": True})
    if not admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    feedback_list = await db.feedback.find(
        {},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return [Feedback(**fb) for fb in feedback_list]

@api_router.put("/admin/feedback/{feedback_id}/read")
async def mark_feedback_read(feedback_id: str, current_user: User = Depends(require_auth)):
    """Mark feedback as read - admin only"""
    admin = await db.admins.find_one({"user_id": current_user.user_id, "is_super_admin": True})
    if not admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.feedback.update_one(
        {"feedback_id": feedback_id},
        {"$set": {"read": True}}
    )
    return {"success": True}

# ==================== GOALS ENDPOINTS ====================

class GoalCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str = "personal"

class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    completed: Optional[bool] = None

class Goal(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    category: str
    completed: bool
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None
    reminder_sent_3_months: bool = False

@api_router.get("/goals", response_model=List[Goal])
async def get_goals(current_user: User = Depends(require_auth)):
    """Get all goals for the current user"""
    goals = await db.goals.find(
        {"user_id": current_user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return [Goal(**goal) for goal in goals]

@api_router.post("/goals", response_model=Goal)
async def create_goal(data: GoalCreate, current_user: User = Depends(require_auth)):
    """Create a new goal"""
    now = datetime.now(timezone.utc)
    goal_doc = {
        "id": f"goal_{uuid.uuid4().hex[:12]}",
        "user_id": current_user.user_id,
        "title": data.title,
        "description": data.description,
        "category": data.category,
        "completed": False,
        "created_at": now,
        "updated_at": now
    }
    await db.goals.insert_one(goal_doc)
    return Goal(**goal_doc)

@api_router.put("/goals/{goal_id}", response_model=Goal)
async def update_goal(goal_id: str, data: GoalUpdate, current_user: User = Depends(require_auth)):
    """Update a goal"""
    goal = await db.goals.find_one(
        {"id": goal_id, "user_id": current_user.user_id},
        {"_id": 0}
    )
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    update_data = {"updated_at": datetime.now(timezone.utc)}
    if data.title is not None:
        update_data["title"] = data.title
    if data.description is not None:
        update_data["description"] = data.description
    if data.category is not None:
        update_data["category"] = data.category
    if data.completed is not None:
        update_data["completed"] = data.completed
        # Set completed_at when goal is marked as completed
        if data.completed and not goal.get("completed"):
            update_data["completed_at"] = datetime.now(timezone.utc)
        elif not data.completed:
            update_data["completed_at"] = None
            update_data["reminder_sent_3_months"] = False
    
    await db.goals.update_one(
        {"id": goal_id, "user_id": current_user.user_id},
        {"$set": update_data}
    )
    
    updated_goal = await db.goals.find_one(
        {"id": goal_id, "user_id": current_user.user_id},
        {"_id": 0}
    )
    return Goal(**updated_goal)

@api_router.delete("/goals/{goal_id}")
async def delete_goal(goal_id: str, current_user: User = Depends(require_auth)):
    """Delete a goal"""
    result = await db.goals.delete_one(
        {"id": goal_id, "user_id": current_user.user_id}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"success": True, "message": "Goal deleted"}

@api_router.get("/goals/reminders")
async def get_goal_reminders(current_user: User = Depends(require_auth)):
    """Get goals that were completed 3+ months ago and haven't been reminded yet"""
    three_months_ago = datetime.now(timezone.utc) - timedelta(days=90)
    
    # Find goals completed more than 3 months ago that haven't been reminded
    reminders = await db.goals.find({
        "user_id": current_user.user_id,
        "completed": True,
        "completed_at": {"$lte": three_months_ago},
        "reminder_sent_3_months": {"$ne": True}
    }, {"_id": 0}).to_list(100)
    
    return reminders

@api_router.post("/goals/{goal_id}/dismiss-reminder")
async def dismiss_goal_reminder(goal_id: str, current_user: User = Depends(require_auth)):
    """Mark a goal reminder as dismissed"""
    result = await db.goals.update_one(
        {"id": goal_id, "user_id": current_user.user_id},
        {"$set": {"reminder_sent_3_months": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"success": True}

# ==================== BADGES ENDPOINTS ====================

class Badge(BaseModel):
    badge_id: str
    user_id: str
    badge_type: str  # e.g., 'first_goal', 'five_goals', 'streak_7', etc.
    earned_at: datetime
    metadata: Optional[dict] = None

class BadgeAwardRequest(BaseModel):
    badge_type: str
    metadata: Optional[dict] = None

# Badge definitions (streak badges removed)
BADGE_DEFINITIONS = {
    "first_goal": {"title": "Første steg", "description": "Fullførte ditt første mål!", "icon": "flag", "color": "#F5B041"},
    "five_goals": {"title": "Målbevisst", "description": "Fullført 5 mål", "icon": "ribbon", "color": "#9B8AC4"},
    "ten_goals": {"title": "Mesteren", "description": "Fullført 10 mål", "icon": "trophy", "color": "#F5B041"},
    "health_hero": {"title": "Helsehelt", "description": "3 helsemål fullført", "icon": "heart", "color": "#E07B67"},
    "quiz_beginner": {"title": "Quiz-nybegynner", "description": "Fullførte første quiz", "icon": "school", "color": "#5DADE2"},
    "quiz_master": {"title": "Quiz-mester", "description": "100% på en quiz", "icon": "medal", "color": "#FFD700"},
    "knowledge_seeker": {"title": "Kunnskapssøker", "description": "Svart på 50 spørsmål", "icon": "bulb", "color": "#9B7EBD"},
    "mental_health_pro": {"title": "Psykisk helse-ekspert", "description": "Fullført alle quiz-kategorier", "icon": "brain", "color": "#7B9E87"},
    "diary_starter": {"title": "Dagbok-start", "description": "Skrev første dagbokinnlegg", "icon": "book", "color": "#E07B67"},
    "reflection_master": {"title": "Refleksjonsmester", "description": "10 dagbokinnlegg med AI-refleksjon", "icon": "sparkles", "color": "#9B8AC4"},
}

@api_router.get("/badges")
async def get_user_badges(current_user: User = Depends(require_auth)):
    """Get all badges earned by the user"""
    badges = await db.badges.find(
        {"user_id": current_user.user_id},
        {"_id": 0}
    ).to_list(100)
    
    # Enrich with badge definitions
    enriched_badges = []
    for badge in badges:
        badge_def = BADGE_DEFINITIONS.get(badge["badge_type"], {})
        enriched_badges.append({
            **badge,
            "title": badge_def.get("title", badge["badge_type"]),
            "description": badge_def.get("description", ""),
            "icon": badge_def.get("icon", "medal"),
            "color": badge_def.get("color", "#F5B041"),
        })
    
    return {"badges": enriched_badges, "total": len(enriched_badges)}

@api_router.get("/badges/definitions")
async def get_badge_definitions():
    """Get all available badge definitions"""
    return {"badges": BADGE_DEFINITIONS}

@api_router.post("/badges/award")
async def award_badge(data: BadgeAwardRequest, current_user: User = Depends(require_auth)):
    """Award a badge to the current user (idempotent - won't duplicate)"""
    # Check if badge already exists
    existing = await db.badges.find_one(
        {"user_id": current_user.user_id, "badge_type": data.badge_type}
    )
    
    if existing:
        return {"awarded": False, "message": "Badge already earned", "badge": existing}
    
    # Award the badge
    badge_doc = {
        "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
        "user_id": current_user.user_id,
        "badge_type": data.badge_type,
        "earned_at": datetime.now(timezone.utc),
        "metadata": data.metadata or {}
    }
    
    await db.badges.insert_one(badge_doc)
    
    # Get badge definition for response
    badge_def = BADGE_DEFINITIONS.get(data.badge_type, {})
    
    return {
        "awarded": True,
        "message": "Badge earned!",
        "badge": {
            **badge_doc,
            "title": badge_def.get("title", data.badge_type),
            "description": badge_def.get("description", ""),
            "icon": badge_def.get("icon", "medal"),
            "color": badge_def.get("color", "#F5B041"),
        }
    }

@api_router.post("/badges/check-and-award")
async def check_and_award_badges(current_user: User = Depends(require_auth)):
    """Check user's progress and award any earned badges"""
    awarded_badges = []
    
    # Get existing badges
    existing_badges = await db.badges.find(
        {"user_id": current_user.user_id},
        {"badge_type": 1}
    ).to_list(100)
    existing_types = {b["badge_type"] for b in existing_badges}
    
    # Check goals progress
    goals = await db.goals.find(
        {"user_id": current_user.user_id}
    ).to_list(1000)
    
    completed_goals = [g for g in goals if g.get("completed")]
    health_goals = [g for g in completed_goals if g.get("category") == "health"]
    
    # First goal badge - only when first goal is COMPLETED
    if len(completed_goals) >= 1 and "first_goal" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "first_goal",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"goals_completed": 1}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["first_goal"]})
    
    # Five goals badge
    if len(completed_goals) >= 5 and "five_goals" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "five_goals",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"goals_completed": len(completed_goals)}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["five_goals"]})
    
    # Ten goals badge
    if len(completed_goals) >= 10 and "ten_goals" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "ten_goals",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"goals_completed": len(completed_goals)}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["ten_goals"]})
    
    # Health hero badge
    if len(health_goals) >= 3 and "health_hero" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "health_hero",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"health_goals_completed": len(health_goals)}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["health_hero"]})
    
    # Check diary entries
    diary_entries = await db.diary_entries.find(
        {"user_id": current_user.user_id}
    ).to_list(1000)
    
    # Diary starter badge
    if len(diary_entries) >= 1 and "diary_starter" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "diary_starter",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["diary_starter"]})
    
    # Reflection master badge
    entries_with_reflection = [e for e in diary_entries if e.get("ai_reflection")]
    if len(entries_with_reflection) >= 10 and "reflection_master" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "reflection_master",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"reflections": len(entries_with_reflection)}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["reflection_master"]})
    
    # Check game progress
    game_progress = await db.game_progress.find(
        {"user_id": current_user.user_id}
    ).to_list(100)
    
    total_answered = sum(p.get("total_answered", 0) for p in game_progress)
    
    # Quiz beginner badge
    if total_answered >= 1 and "quiz_beginner" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "quiz_beginner",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["quiz_beginner"]})
    
    # Knowledge seeker badge (50 questions)
    if total_answered >= 50 and "knowledge_seeker" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "knowledge_seeker",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"questions_answered": total_answered}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["knowledge_seeker"]})
    
    # Quiz master badge (100% on any quiz)
    for progress in game_progress:
        if progress.get("best_score", 0) == progress.get("best_score_total", 0) > 0:
            if "quiz_master" not in existing_types:
                badge_doc = {
                    "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
                    "user_id": current_user.user_id,
                    "badge_type": "quiz_master",
                    "earned_at": datetime.now(timezone.utc),
                    "metadata": {"category": progress.get("category_id")}
                }
                await db.badges.insert_one(badge_doc)
                awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["quiz_master"]})
                break
    
    # Mental health pro badge (all 4 categories played)
    categories_played = {p.get("category_id") for p in game_progress if p.get("total_answered", 0) > 0}
    if len(categories_played) >= 4 and "mental_health_pro" not in existing_types:
        badge_doc = {
            "badge_id": f"badge_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "badge_type": "mental_health_pro",
            "earned_at": datetime.now(timezone.utc),
            "metadata": {"categories": list(categories_played)}
        }
        await db.badges.insert_one(badge_doc)
        awarded_badges.append({**badge_doc, **BADGE_DEFINITIONS["mental_health_pro"]})
    
    return {
        "checked": True,
        "awarded_badges": awarded_badges,
        "total_badges": len(existing_types) + len(awarded_badges)
    }

# ==================== GAME PROGRESS ENDPOINTS ====================

class GameProgressUpdate(BaseModel):
    category_id: str
    question_ids_answered: List[str]
    correct_count: int
    total_count: int

class GameProgress(BaseModel):
    user_id: str
    category_id: str
    question_ids_answered: List[str]
    total_correct: int
    total_answered: int
    best_score: int
    best_score_total: int
    sessions_played: int
    last_played: datetime
    created_at: datetime

@api_router.get("/game/progress")
async def get_game_progress(current_user: User = Depends(require_auth)):
    """Get all game progress for the current user"""
    progress_list = await db.game_progress.find(
        {"user_id": current_user.user_id},
        {"_id": 0}
    ).to_list(100)
    return {"progress": progress_list}

@api_router.get("/game/progress/{category_id}")
async def get_category_progress(category_id: str, current_user: User = Depends(require_auth)):
    """Get game progress for a specific category"""
    progress = await db.game_progress.find_one(
        {"user_id": current_user.user_id, "category_id": category_id},
        {"_id": 0}
    )
    if not progress:
        return {
            "category_id": category_id,
            "question_ids_answered": [],
            "total_correct": 0,
            "total_answered": 0,
            "best_score": 0,
            "best_score_total": 0,
            "sessions_played": 0
        }
    return progress

@api_router.post("/game/progress")
async def update_game_progress(data: GameProgressUpdate, current_user: User = Depends(require_auth)):
    """Update game progress after completing a session"""
    now = datetime.now(timezone.utc)
    
    # Check if progress exists
    existing = await db.game_progress.find_one(
        {"user_id": current_user.user_id, "category_id": data.category_id},
        {"_id": 0}
    )
    
    if existing:
        # Merge answered questions (avoid duplicates)
        existing_answered = set(existing.get("question_ids_answered", []))
        new_answered = set(data.question_ids_answered)
        all_answered = list(existing_answered.union(new_answered))
        
        # Calculate new best score
        current_best = existing.get("best_score", 0)
        current_best_total = existing.get("best_score_total", 0)
        new_best = current_best
        new_best_total = current_best_total
        
        # Update best score if this session was better (percentage-wise)
        if data.total_count > 0:
            current_pct = (current_best / current_best_total * 100) if current_best_total > 0 else 0
            new_pct = (data.correct_count / data.total_count * 100)
            if new_pct > current_pct or (new_pct == current_pct and data.correct_count > current_best):
                new_best = data.correct_count
                new_best_total = data.total_count
        
        await db.game_progress.update_one(
            {"user_id": current_user.user_id, "category_id": data.category_id},
            {
                "$set": {
                    "question_ids_answered": all_answered,
                    "total_correct": existing.get("total_correct", 0) + data.correct_count,
                    "total_answered": existing.get("total_answered", 0) + data.total_count,
                    "best_score": new_best,
                    "best_score_total": new_best_total,
                    "sessions_played": existing.get("sessions_played", 0) + 1,
                    "last_played": now
                }
            }
        )
    else:
        # Create new progress
        progress_doc = {
            "user_id": current_user.user_id,
            "category_id": data.category_id,
            "question_ids_answered": data.question_ids_answered,
            "total_correct": data.correct_count,
            "total_answered": data.total_count,
            "best_score": data.correct_count,
            "best_score_total": data.total_count,
            "sessions_played": 1,
            "last_played": now,
            "created_at": now
        }
        await db.game_progress.insert_one(progress_doc)
    
    # Return updated progress
    updated = await db.game_progress.find_one(
        {"user_id": current_user.user_id, "category_id": data.category_id},
        {"_id": 0}
    )
    return updated

@api_router.delete("/game/progress/{category_id}")
async def reset_category_progress(category_id: str, current_user: User = Depends(require_auth)):
    """Reset progress for a specific category"""
    await db.game_progress.delete_one(
        {"user_id": current_user.user_id, "category_id": category_id}
    )
    return {"success": True, "message": "Progress reset"}

# ==================== SUBSCRIPTION/PAYMENT ENDPOINTS ====================

class CreateSubscriptionRequest(BaseModel):
    plan_type: str  # "monthly" or "yearly"

class SubscriptionResponse(BaseModel):
    subscription_id: str
    client_secret: str
    status: str
    plan_type: str
    amount_nok: int

@api_router.get("/subscription/plans")
async def get_subscription_plans():
    """Get available subscription plans"""
    return {
        "plans": [
            {
                "id": "monthly",
                "name": "Månedlig",
                "price_nok": 79,
                "interval": "måned",
                "description": "Perfekt for å prøve Terapidagboken"
            },
            {
                "id": "yearly", 
                "name": "Årlig",
                "price_nok": 499,
                "interval": "år",
                "description": "Spar 449 kr per år",
                "savings": "Spar 37%"
            }
        ],
        "currency": "NOK",
        "trial_days": 7
    }

@api_router.post("/subscription/create")
async def create_subscription(data: CreateSubscriptionRequest, current_user: User = Depends(require_auth)):
    """Create a new subscription for the user"""
    if not STRIPE_SECRET_KEY:
        raise HTTPException(status_code=500, detail="Stripe ikke konfigurert")
    
    plan = SUBSCRIPTION_PLANS.get(data.plan_type)
    if not plan:
        raise HTTPException(status_code=400, detail="Ugyldig abonnementstype")
    
    try:
        # Check if user already has a Stripe customer ID
        user_doc = await db.users.find_one({"user_id": current_user.user_id})
        stripe_customer_id = user_doc.get("stripe_customer_id") if user_doc else None
        
        # Create Stripe customer if not exists
        if not stripe_customer_id:
            customer = stripe.Customer.create(
                email=current_user.email,
                name=current_user.name,
                metadata={"user_id": current_user.user_id}
            )
            stripe_customer_id = customer.id
            
            # Save Stripe customer ID to user
            await db.users.update_one(
                {"user_id": current_user.user_id},
                {"$set": {"stripe_customer_id": stripe_customer_id}}
            )
        
        # Create a PaymentIntent for the subscription
        payment_intent = stripe.PaymentIntent.create(
            amount=plan["amount_ore"],
            currency="nok",
            customer=stripe_customer_id,
            metadata={
                "user_id": current_user.user_id,
                "plan_type": data.plan_type,
                "subscription": "true"
            },
            automatic_payment_methods={"enabled": True},
        )
        
        # Store pending subscription in database
        subscription_doc = {
            "subscription_id": f"sub_{uuid.uuid4().hex[:12]}",
            "user_id": current_user.user_id,
            "stripe_customer_id": stripe_customer_id,
            "stripe_payment_intent_id": payment_intent.id,
            "plan_type": data.plan_type,
            "amount_nok": plan["price_nok"],
            "status": "pending",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        await db.subscriptions.insert_one(subscription_doc)
        
        return {
            "subscription_id": subscription_doc["subscription_id"],
            "client_secret": payment_intent.client_secret,
            "status": "pending",
            "plan_type": data.plan_type,
            "amount_nok": plan["price_nok"],
            "stripe_customer_id": stripe_customer_id
        }
        
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=f"Stripe feil: {str(e)}")

@api_router.post("/subscription/confirm")
async def confirm_subscription(
    payment_intent_id: str,
    current_user: User = Depends(require_auth)
):
    """Confirm subscription after successful payment"""
    try:
        # Verify payment intent
        payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        
        if payment_intent.status != "succeeded":
            raise HTTPException(status_code=400, detail="Betaling ikke fullført")
        
        # Update subscription status
        now = datetime.now(timezone.utc)
        plan_type = payment_intent.metadata.get("plan_type", "monthly")
        
        # Calculate subscription end date
        if plan_type == "yearly":
            expires_at = now + timedelta(days=365)
        else:
            expires_at = now + timedelta(days=30)
        
        await db.subscriptions.update_one(
            {"stripe_payment_intent_id": payment_intent_id},
            {
                "$set": {
                    "status": "active",
                    "activated_at": now,
                    "expires_at": expires_at,
                    "updated_at": now
                }
            }
        )
        
        # Update user's subscription status
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {
                "$set": {
                    "has_subscription": True,
                    "subscription_expires_at": expires_at,
                    "subscription_plan": plan_type
                }
            }
        )
        
        return {
            "success": True,
            "message": "Abonnement aktivert!",
            "expires_at": expires_at.isoformat()
        }
        
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=f"Stripe feil: {str(e)}")

@api_router.get("/subscription/status")
async def get_subscription_status(current_user: User = Depends(require_auth)):
    """Get current user's subscription status"""
    user_doc = await db.users.find_one({"user_id": current_user.user_id})
    
    if not user_doc:
        raise HTTPException(status_code=404, detail="Bruker ikke funnet")
    
    has_subscription = user_doc.get("has_subscription", False)
    expires_at = user_doc.get("subscription_expires_at")
    plan = user_doc.get("subscription_plan")
    
    # Check if subscription has expired
    if has_subscription and expires_at:
        if isinstance(expires_at, datetime) and expires_at < datetime.now(timezone.utc):
            has_subscription = False
            await db.users.update_one(
                {"user_id": current_user.user_id},
                {"$set": {"has_subscription": False}}
            )
    
    return {
        "has_subscription": has_subscription,
        "plan": plan,
        "expires_at": expires_at.isoformat() if expires_at else None,
        "is_trial": False  # Can implement trial logic here
    }

@api_router.post("/subscription/cancel")
async def cancel_subscription(current_user: User = Depends(require_auth)):
    """Cancel user's subscription (will expire at end of period)"""
    # Mark subscription as canceled (will expire at end of period)
    await db.subscriptions.update_one(
        {"user_id": current_user.user_id, "status": "active"},
        {
            "$set": {
                "status": "canceled",
                "canceled_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    return {
        "success": True,
        "message": "Abonnementet vil avsluttes ved slutten av perioden"
    }

@api_router.post("/webhooks/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events"""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    if STRIPE_WEBHOOK_SECRET:
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, STRIPE_WEBHOOK_SECRET
            )
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid payload")
        except stripe.error.SignatureVerificationError:
            raise HTTPException(status_code=400, detail="Invalid signature")
    else:
        # For testing without webhook secret
        import json
        event = json.loads(payload)
    
    event_type = event.get("type", event.get("type"))
    
    if event_type == "payment_intent.succeeded":
        payment_intent = event["data"]["object"]
        # Handle successful payment
        await db.subscriptions.update_one(
            {"stripe_payment_intent_id": payment_intent["id"]},
            {"$set": {"status": "active", "updated_at": datetime.now(timezone.utc)}}
        )
    
    elif event_type == "payment_intent.payment_failed":
        payment_intent = event["data"]["object"]
        await db.subscriptions.update_one(
            {"stripe_payment_intent_id": payment_intent["id"]},
            {"$set": {"status": "failed", "updated_at": datetime.now(timezone.utc)}}
        )
    
    return {"received": True}

# ==================== PROMO CODE ENDPOINTS ====================

# Admin emails that have admin access
ADMIN_EMAILS = ["123test@test.com", "admin@terapidagboken.no"]

async def require_admin(current_user: User = Depends(require_auth)) -> User:
    """Require admin privileges"""
    user_doc = await db.users.find_one({"user_id": current_user.user_id})
    is_admin = user_doc.get("is_admin", False) if user_doc else False
    
    # Also check if email is in admin list
    if current_user.email in ADMIN_EMAILS:
        is_admin = True
        # Update user to be admin
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": {"is_admin": True}}
        )
    
    if not is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@api_router.post("/admin/promo-codes", response_model=PromoCode)
async def create_promo_code(promo_data: PromoCodeCreate, admin_user: User = Depends(require_admin)):
    """Create a new promo code (admin only)"""
    # Check if code already exists
    existing = await db.promo_codes.find_one({"code": promo_data.code.upper()})
    if existing:
        raise HTTPException(status_code=400, detail="Promo code already exists")
    
    promo_doc = {
        "code": promo_data.code.upper(),
        "description": promo_data.description,
        "type": promo_data.type,
        "duration_days": promo_data.duration_days,
        "max_uses": promo_data.max_uses,
        "current_uses": 0,
        "is_active": True,
        "created_at": datetime.now(timezone.utc),
        "expires_at": promo_data.expires_at,
        "created_by": admin_user.user_id
    }
    
    await db.promo_codes.insert_one(promo_doc)
    return PromoCode(**promo_doc)

@api_router.get("/admin/promo-codes")
async def list_promo_codes(admin_user: User = Depends(require_admin)):
    """List all promo codes (admin only)"""
    codes = await db.promo_codes.find({}).to_list(length=100)
    for code in codes:
        code.pop("_id", None)
    return codes

@api_router.put("/admin/promo-codes/{code}")
async def update_promo_code(code: str, is_active: bool, admin_user: User = Depends(require_admin)):
    """Activate/deactivate a promo code (admin only)"""
    result = await db.promo_codes.update_one(
        {"code": code.upper()},
        {"$set": {"is_active": is_active}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Promo code not found")
    return {"success": True, "is_active": is_active}

@api_router.delete("/admin/promo-codes/{code}")
async def delete_promo_code(code: str, admin_user: User = Depends(require_admin)):
    """Delete a promo code (admin only)"""
    result = await db.promo_codes.delete_one({"code": code.upper()})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Promo code not found")
    return {"success": True, "message": "Promo code deleted"}

@api_router.post("/promo-codes/redeem", response_model=PromoCodeResponse)
async def redeem_promo_code(redeem_data: PromoCodeRedeem, current_user: User = Depends(require_auth)):
    """Redeem a promo code"""
    code = redeem_data.code.upper().strip()
    
    # Find the promo code
    promo = await db.promo_codes.find_one({"code": code})
    if not promo:
        return PromoCodeResponse(success=False, message="Ugyldig promokode")
    
    # Check if active
    if not promo.get("is_active", False):
        return PromoCodeResponse(success=False, message="Denne promokoden er ikke lenger aktiv")
    
    # Check if expired
    if promo.get("expires_at") and promo["expires_at"] < datetime.now(timezone.utc):
        return PromoCodeResponse(success=False, message="Denne promokoden har utløpt")
    
    # Check max uses
    if promo.get("max_uses") and promo.get("current_uses", 0) >= promo["max_uses"]:
        return PromoCodeResponse(success=False, message="Denne promokoden er brukt opp")
    
    # Check if user already used this code
    existing_use = await db.promo_code_uses.find_one({
        "user_id": current_user.user_id,
        "code": code
    })
    if existing_use:
        return PromoCodeResponse(success=False, message="Du har allerede brukt denne promokoden")
    
    # Apply the promo code
    now = datetime.now(timezone.utc)
    
    if promo["type"] == "lifetime_free":
        # Lifetime free access
        premium_expires_at = datetime(2099, 12, 31, tzinfo=timezone.utc)
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": {
                "is_premium": True,
                "premium_expires_at": premium_expires_at
            }}
        )
    elif promo["type"] == "free_period":
        # Free period
        duration_days = promo.get("duration_days", 30)
        # Get current premium expiry or now
        user_doc = await db.users.find_one({"user_id": current_user.user_id})
        current_expiry = user_doc.get("premium_expires_at")
        
        if current_expiry and current_expiry > now:
            # Extend from current expiry
            premium_expires_at = current_expiry + timedelta(days=duration_days)
        else:
            # Start from now
            premium_expires_at = now + timedelta(days=duration_days)
        
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": {
                "is_premium": True,
                "premium_expires_at": premium_expires_at
            }}
        )
    else:
        return PromoCodeResponse(success=False, message="Ukjent promokode-type")
    
    # Record the use
    await db.promo_code_uses.insert_one({
        "user_id": current_user.user_id,
        "code": code,
        "used_at": now
    })
    
    # Increment usage count
    await db.promo_codes.update_one(
        {"code": code},
        {"$inc": {"current_uses": 1}}
    )
    
    return PromoCodeResponse(
        success=True,
        message="Promokoden er aktivert! Du har nå premium-tilgang.",
        premium_expires_at=premium_expires_at
    )

@api_router.get("/user/premium-status")
async def get_premium_status(current_user: User = Depends(require_auth)):
    """Get user's premium status"""
    user_doc = await db.users.find_one({"user_id": current_user.user_id})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    is_premium = user_doc.get("is_premium", False)
    premium_expires_at = user_doc.get("premium_expires_at")
    
    # Check if premium has expired
    if is_premium and premium_expires_at:
        if premium_expires_at < datetime.now(timezone.utc):
            is_premium = False
            await db.users.update_one(
                {"user_id": current_user.user_id},
                {"$set": {"is_premium": False}}
            )
    
    return {
        "is_premium": is_premium,
        "premium_expires_at": premium_expires_at.isoformat() if premium_expires_at else None,
        "is_admin": user_doc.get("is_admin", False) or current_user.email in ADMIN_EMAILS
    }

# ==================== DIARY SETTINGS ====================

class DiarySettings(BaseModel):
    cover_color: Optional[str] = None
    cover_design: Optional[str] = None
    cover_decoration: Optional[str] = None

@api_router.get("/user/diary-settings")
async def get_diary_settings(current_user: User = Depends(require_auth)):
    """Get user's diary customization settings"""
    user_doc = await db.users.find_one({"user_id": current_user.user_id})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "cover_color": user_doc.get("diary_cover_color"),
        "cover_design": user_doc.get("diary_cover_design"),
        "cover_decoration": user_doc.get("diary_cover_decoration")
    }

@api_router.put("/user/diary-settings")
async def update_diary_settings(settings: DiarySettings, current_user: User = Depends(require_auth)):
    """Update user's diary customization settings"""
    update_data = {}
    if settings.cover_color is not None:
        update_data["diary_cover_color"] = settings.cover_color
    if settings.cover_design is not None:
        update_data["diary_cover_design"] = settings.cover_design
    if settings.cover_decoration is not None:
        update_data["diary_cover_decoration"] = settings.cover_decoration
    
    if update_data:
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": update_data}
        )
    
    return {"success": True}

# ==================== ROOT ====================

@api_router.get("/")
async def root():
    return {"message": "Terapidagboken API", "version": "1.0.0"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
