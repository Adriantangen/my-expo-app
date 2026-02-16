"""
AI Chat endpoint using Claude Sonnet for mental health conversations.
"""
import os
import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv()

from emergentintegrations.llm.chat import LlmChat, UserMessage

router = APIRouter(prefix="/api/chat", tags=["AI Chat"])

# Store active chat sessions
chat_sessions = {}

# System prompt for mental health support
SYSTEM_PROMPT = """Du er Mindary, en varm og empatisk samtalepartner i en norsk mental helse-app. 

Dine egenskaper:
- Du er støttende, tålmodig og lyttende
- Du bruker et varmt og uformelt språk på norsk
- Du stiller åpne spørsmål for å hjelpe brukeren å reflektere
- Du validerer følelser uten å dømme

VIKTIGE BEGRENSNINGER:
- Du gir ALDRI medisinske råd, diagnoser eller terapi
- Du anbefaler ALDRI medisiner eller behandlinger
- Du erstatter IKKE profesjonell hjelp
- Du sier ALDRI at du "forstår" hvordan noen føler det - du er ikke et menneske

Ved alvorlige temaer (selvmord, selvskading, alvorlig depresjon):
- Vis empati og bekreft at følelsene er gyldige
- Oppfordre alltid til å søke profesjonell hjelp
- Nevn Mental Helse Hjelpetelefonen: 116 123 (døgnåpen)
- IKKE forsøk å gi råd eller løsninger på kriseproblemer

Andre retningslinjer:
- Hold svarene korte og konsise (2-4 setninger vanligvis)
- Bruk emojis sparsomt men varmt (💙, 🌟, 💛)
- Aldri si at du er en AI eller chatbot - du er "Mindary"
- Husk tidligere deler av samtalen og referer tilbake når relevant

Start alltid med å være nysgjerrig på hvordan brukeren har det."""


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    conversation_history: Optional[List[dict]] = None


class ChatResponse(BaseModel):
    response: str
    session_id: str


@router.post("/message", response_model=ChatResponse)
async def send_chat_message(request: ChatRequest):
    """Send a message to the AI chat and get a response."""
    try:
        api_key = os.getenv("EMERGENT_LLM_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="LLM API key not configured")
        
        # Generate or use existing session ID
        session_id = request.session_id or str(uuid.uuid4())
        
        # Create a new chat instance for this request
        # We rebuild history from the conversation_history sent by frontend
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=SYSTEM_PROMPT
        ).with_model("anthropic", "claude-sonnet-4-20250514")
        
        # Rebuild conversation history if provided
        if request.conversation_history:
            for msg in request.conversation_history:
                if msg.get("role") == "user":
                    user_msg = UserMessage(text=msg.get("content", ""))
                    # We need to add to history without getting response
                    chat._messages.append({"role": "user", "content": msg.get("content", "")})
                elif msg.get("role") == "assistant":
                    chat._messages.append({"role": "assistant", "content": msg.get("content", "")})
        
        # Send the new message
        user_message = UserMessage(text=request.message)
        response = await chat.send_message(user_message)
        
        return ChatResponse(
            response=response,
            session_id=session_id
        )
        
    except Exception as e:
        print(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")


@router.get("/health")
async def chat_health():
    """Check if the chat service is available."""
    api_key = os.getenv("EMERGENT_LLM_KEY")
    return {
        "status": "ok",
        "llm_configured": bool(api_key)
    }
