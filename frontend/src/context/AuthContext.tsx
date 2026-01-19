import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface User {
  user_id: string;
  email: string;
  name: string;
  picture?: string;
  preferred_language: string;
  created_at: string;
  gender?: string;
  age?: number;
  two_fa_enabled?: boolean;
  two_fa_methods?: string[];
  biometric_enabled?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  requires2FA: boolean;
  biometricAvailable: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ requires2FA: boolean }>;
  register: (email: string, password: string, name: string, language: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  loginWithBiometric: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  // 2FA methods
  send2FACode: () => Promise<{ email_masked: string }>;
  verify2FACode: (code: string, rememberDevice: boolean) => Promise<{ biometric_token?: string }>;
  get2FAStatus: () => Promise<{
    two_fa_enabled: boolean;
    biometric_enabled: boolean;
    two_fa_methods: string[];
  }>;
  enable2FA: () => Promise<void>;
  disable2FA: () => Promise<void>;
  enableBiometric: () => Promise<string>;
  disableBiometric: () => Promise<void>;
  checkBiometricAvailability: () => Promise<boolean>;
  hasSavedBiometricCredentials: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Secure storage keys
const BIOMETRIC_TOKEN_KEY = 'mindiary_biometric_token';
const BIOMETRIC_EMAIL_KEY = 'mindiary_biometric_email';
const REMEMBER_ME_KEY = 'mindiary_remember_me';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requires2FA, setRequires2FA] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    loadStoredAuth();
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'web') {
        setBiometricAvailable(false);
        return false;
      }
      
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const available = compatible && enrolled;
      setBiometricAvailable(available);
      return available;
    } catch (e) {
      console.log('Biometric check failed:', e);
      setBiometricAvailable(false);
      return false;
    }
  };

  const hasSavedBiometricCredentials = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'web') return false;
      
      const biometricToken = await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY);
      const biometricEmail = await SecureStore.getItemAsync(BIOMETRIC_EMAIL_KEY);
      return !!(biometricToken && biometricEmail);
    } catch (e) {
      return false;
    }
  };

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('session_token');
      const storedUser = await AsyncStorage.getItem('user');
      const rememberMe = await AsyncStorage.getItem(REMEMBER_ME_KEY);
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Verify token is still valid
        try {
          const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
            },
          });
          
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
            await AsyncStorage.setItem('user', JSON.stringify(userData));
          } else {
            // Token invalid, clear storage
            await clearAuthStorage();
          }
        } catch (e) {
          console.log('Failed to verify token:', e);
          // If no remember me, clear on error
          if (rememberMe !== 'true') {
            await clearAuthStorage();
          }
        }
      }
    } catch (e) {
      console.log('Failed to load auth:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAuthStorage = async () => {
    await AsyncStorage.removeItem('session_token');
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem(REMEMBER_ME_KEY);
    setToken(null);
    setUser(null);
  };

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<{ requires2FA: boolean }> => {
    const response = await fetch(`${BACKEND_URL}/api/auth/login-with-options`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, remember_me: rememberMe }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Login failed');
    }

    const data = await response.json();
    await AsyncStorage.setItem('session_token', data.access_token);
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    
    if (rememberMe) {
      await AsyncStorage.setItem(REMEMBER_ME_KEY, 'true');
    }
    
    setToken(data.access_token);
    setUser(data.user);
    
    // Check if 2FA is required
    const needsTwoFA = data.requires_2fa && data.user.two_fa_enabled;
    setRequires2FA(needsTwoFA);
    
    return { requires2FA: needsTwoFA };
  };

  const register = async (email: string, password: string, name: string, language: string) => {
    console.log('Registering user:', { email, name, language });
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name, preferred_language: language }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }

      const data = await response.json();
      await AsyncStorage.setItem('session_token', data.access_token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
    } catch (e: any) {
      console.error('Register exception:', e);
      throw e;
    }
  };

  const loginWithGoogle = async () => {
    const redirectUrl = Platform.OS === 'web'
      ? window.location.origin + '/'
      : Linking.createURL('/');

    const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;

    if (Platform.OS === 'web') {
      window.location.href = authUrl;
      return;
    }

    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

    if (result.type === 'success' && result.url) {
      const url = new URL(result.url);
      const sessionId = url.hash?.split('session_id=')[1] || url.searchParams.get('session_id');

      if (sessionId) {
        const response = await fetch(`${BACKEND_URL}/api/auth/google/session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ session_id: sessionId }),
        });

        if (response.ok) {
          const data = await response.json();
          await AsyncStorage.setItem('session_token', data.session_token);
          await AsyncStorage.setItem('user', JSON.stringify(data.user));
          setToken(data.session_token);
          setUser(data.user);
        }
      }
    }
  };

  const loginWithApple = async () => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      const { identityToken, email, fullName, user: appleUserId } = credential;

      if (!identityToken) {
        throw new Error('Apple Sign-In failed: No identity token received');
      }

      const response = await fetch(`${BACKEND_URL}/api/auth/apple`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identity_token: identityToken,
          user_id: appleUserId,
          email: email,
          full_name: fullName ? `${fullName.givenName || ''} ${fullName.familyName || ''}`.trim() : null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Apple Sign-In failed');
      }

      const data = await response.json();
      await AsyncStorage.setItem('session_token', data.access_token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
    } catch (e: any) {
      if (e.code === 'ERR_REQUEST_CANCELED') {
        return;
      }
      throw e;
    }
  };

  const loginWithBiometric = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'web') return false;
      
      // Check if we have stored credentials
      const biometricToken = await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY);
      const biometricEmail = await SecureStore.getItemAsync(BIOMETRIC_EMAIL_KEY);
      
      if (!biometricToken || !biometricEmail) {
        console.log('No biometric credentials stored');
        return false;
      }
      
      // Authenticate with biometrics
      const authResult = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Logg inn med biometri',
        cancelLabel: 'Avbryt',
        fallbackLabel: 'Bruk passord',
        disableDeviceFallback: false,
      });
      
      if (!authResult.success) {
        console.log('Biometric auth failed:', authResult.error);
        return false;
      }
      
      // Send to backend
      const response = await fetch(`${BACKEND_URL}/api/auth/biometric-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: biometricEmail,
          biometric_token: biometricToken,
        }),
      });
      
      if (!response.ok) {
        // Token might be invalid, clear it
        await SecureStore.deleteItemAsync(BIOMETRIC_TOKEN_KEY);
        await SecureStore.deleteItemAsync(BIOMETRIC_EMAIL_KEY);
        return false;
      }
      
      const data = await response.json();
      await AsyncStorage.setItem('session_token', data.access_token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
      
      return true;
    } catch (e) {
      console.error('Biometric login error:', e);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    } catch (e) {
      console.log('Logout error:', e);
    }

    await clearAuthStorage();
    setRequires2FA(false);
  };

  const updateProfile = async (data: Partial<User>) => {
    const response = await fetch(`${BACKEND_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const updatedUser = await response.json();
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  // 2FA Methods
  const send2FACode = async (): Promise<{ email_masked: string }> => {
    const response = await fetch(`${BACKEND_URL}/api/auth/2fa/send-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ method: 'email' }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to send verification code');
    }

    return await response.json();
  };

  const verify2FACode = async (code: string, rememberDevice: boolean): Promise<{ biometric_token?: string }> => {
    const response = await fetch(`${BACKEND_URL}/api/auth/2fa/verify-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ code, remember_device: rememberDevice }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Invalid verification code');
    }

    const data = await response.json();
    
    // Store biometric token if provided
    if (data.biometric_token && user && Platform.OS !== 'web') {
      await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, data.biometric_token);
      await SecureStore.setItemAsync(BIOMETRIC_EMAIL_KEY, user.email);
    }
    
    // Update user data
    if (user) {
      const updatedUser = {
        ...user,
        two_fa_enabled: true,
        biometric_enabled: rememberDevice,
      };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
    
    setRequires2FA(false);
    
    return data;
  };

  const get2FAStatus = async () => {
    const response = await fetch(`${BACKEND_URL}/api/auth/2fa/status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get 2FA status');
    }

    return await response.json();
  };

  const enable2FA = async () => {
    // First send a verification code
    await send2FACode();
  };

  const disable2FA = async () => {
    const response = await fetch(`${BACKEND_URL}/api/auth/2fa/disable`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to disable 2FA');
    }
    
    // Clear biometric credentials
    if (Platform.OS !== 'web') {
      await SecureStore.deleteItemAsync(BIOMETRIC_TOKEN_KEY);
      await SecureStore.deleteItemAsync(BIOMETRIC_EMAIL_KEY);
    }
    
    // Update user
    if (user) {
      const updatedUser = {
        ...user,
        two_fa_enabled: false,
        biometric_enabled: false,
      };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const enableBiometric = async (): Promise<string> => {
    const response = await fetch(`${BACKEND_URL}/api/auth/2fa/enable-biometric`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ enable: true }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to enable biometric');
    }

    const data = await response.json();
    
    // Store biometric token
    if (data.biometric_token && user && Platform.OS !== 'web') {
      await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, data.biometric_token);
      await SecureStore.setItemAsync(BIOMETRIC_EMAIL_KEY, user.email);
    }
    
    // Update user
    if (user) {
      const updatedUser = { ...user, biometric_enabled: true };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
    
    return data.biometric_token;
  };

  const disableBiometric = async () => {
    const response = await fetch(`${BACKEND_URL}/api/auth/2fa/enable-biometric`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ enable: false }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to disable biometric');
    }
    
    // Clear biometric credentials
    if (Platform.OS !== 'web') {
      await SecureStore.deleteItemAsync(BIOMETRIC_TOKEN_KEY);
      await SecureStore.deleteItemAsync(BIOMETRIC_EMAIL_KEY);
    }
    
    // Update user
    if (user) {
      const updatedUser = { ...user, biometric_enabled: false };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        requires2FA,
        biometricAvailable,
        login,
        register,
        loginWithGoogle,
        loginWithApple,
        loginWithBiometric,
        logout,
        updateProfile,
        send2FACode,
        verify2FACode,
        get2FAStatus,
        enable2FA,
        disable2FA,
        enableBiometric,
        disableBiometric,
        checkBiometricAvailability,
        hasSavedBiometricCredentials,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
