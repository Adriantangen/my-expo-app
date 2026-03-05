/**
 * LocalAuthContext - Lokal autentisering for Mindary
 * Ingen server-kommunikasjon - alt lagres på enheten
 * Støtter biometrisk innlogging (Face ID / Touch ID) og PIN-kode
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalStorage from '../storage/LocalStorage';

interface LocalUser {
  id: string;
  name: string;
  avatar?: string;
  gender?: string;
  age?: number;
  language: string;
  createdAt: string;
}

interface LocalAuthContextType {
  // State
  user: LocalUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isSetupComplete: boolean;
  biometricAvailable: boolean;
  biometricEnabled: boolean;
  
  // Setup
  setupAccount: (name: string, pin: string, enableBiometric: boolean, securityData?: { q1: string; a1: string; q2: string; a2: string }, language?: string) => Promise<void>;
  
  // Authentication
  authenticateWithBiometric: () => Promise<boolean>;
  authenticateWithPin: (pin: string) => Promise<boolean>;
  loginSilently: () => Promise<void>;
  lockApp: () => Promise<void>;
  
  // Profile
  updateProfile: (updates: Partial<LocalUser>) => Promise<void>;
  
  // Settings
  changePinCode: (oldPin: string, newPin: string) => Promise<boolean>;
  toggleBiometric: (enable: boolean) => Promise<void>;
  
  // Data
  resetAllData: () => Promise<void>;
  exportData: () => Promise<object>;
  importData: (data: any) => Promise<void>;
  
  // Security questions
  verifySecurityAnswers: (a1: string, a2: string) => Promise<boolean>;
  getSecurityQuestions: () => Promise<{ q1: string; q2: string } | null>;
  resetPinWithSecurity: (newPin: string) => Promise<void>;
}

const LocalAuthContext = createContext<LocalAuthContextType | undefined>(undefined);

export function LocalAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  // Initialize on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    console.log('initializeAuth started');
    try {
      setIsLoading(true);
      
      // Check if biometric is available on device
      console.log('Checking biometric availability...');
      const isBioAvailable = await checkBiometricAvailability();
      console.log('Biometric available:', isBioAvailable);
      
      // Check if app has been set up
      console.log('Checking if app is set up...');
      const setupComplete = await LocalStorage.isAppSetupComplete();
      console.log('Setup complete:', setupComplete);
      setIsSetupComplete(setupComplete);
      
      if (setupComplete) {
        // Load user profile
        const profile = await LocalStorage.getUserProfile();
        if (profile) {
          setUser(profile);
        }
        
        // Check if biometric is enabled
        const bioEnabled = await LocalStorage.isBiometricEnabled();
        setBiometricEnabled(bioEnabled);
        
        // On mobile, try biometric auth automatically if enabled
        // Use the returned value from checkBiometricAvailability, not state
        if (bioEnabled && isBioAvailable && Platform.OS !== 'web') {
          try {
            // Add timeout to prevent infinite waiting
            const timeoutPromise = new Promise<boolean>((_, reject) => 
              setTimeout(() => reject(new Error('Biometric timeout')), 5000)
            );
            const success = await Promise.race([
              authenticateWithBiometric(),
              timeoutPromise
            ]);
            if (success) {
              setIsAuthenticated(true);
            }
          } catch (bioError) {
            console.log('Biometric auth skipped or timed out:', bioError);
            // Don't block app loading if biometric fails
          }
        }
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkBiometricAvailability = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'web') {
        console.log('Biometric check: Web platform - not available');
        setBiometricAvailable(false);
        return false;
      }
      
      const compatible = await LocalAuthentication.hasHardwareAsync();
      console.log('Biometric check: hasHardware =', compatible);
      
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      console.log('Biometric check: isEnrolled =', enrolled);
      
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      console.log('Biometric check: supportedTypes =', types);
      
      const isAvailable = compatible && enrolled;
      console.log('Biometric check: final isAvailable =', isAvailable);
      
      setBiometricAvailable(isAvailable);
      return isAvailable;
    } catch (error) {
      console.error('Failed to check biometric:', error);
      setBiometricAvailable(false);
      return false;
    }
  };

  const setupAccount = async (
    name: string, 
    pin: string, 
    enableBiometric: boolean,
    securityData?: { q1: string; a1: string; q2: string; a2: string },
    language: string = 'en'
  ): Promise<void> => {
    try {
      // Create user profile
      const newUser: LocalStorage.LocalUserProfile = {
        id: LocalStorage.generateId(),
        name,
        language,
        createdAt: new Date().toISOString(),
      };
      
      // Save everything
      await LocalStorage.saveUserProfile(newUser);
      await LocalStorage.setPinCode(pin);
      await LocalStorage.setBiometricEnabled(enableBiometric);
      await LocalStorage.setAppSetupComplete(true);
      
      // Save security questions if provided
      if (securityData) {
        await AsyncStorage.setItem('@security_questions', JSON.stringify(securityData));
      }
      
      // Initialize default settings
      await LocalStorage.saveAppSettings({
        theme: 'light',
        language,
        notificationsEnabled: false,
        autoLockTimeout: 5,
      });
      
      // Update state
      setUser(newUser);
      setBiometricEnabled(enableBiometric);
      setIsSetupComplete(true);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Failed to setup account:', error);
      throw error;
    }
  };

  const verifySecurityAnswers = async (a1: string, a2: string): Promise<boolean> => {
    try {
      const stored = await AsyncStorage.getItem('@security_questions');
      if (!stored) return false;
      
      const securityData = JSON.parse(stored);
      // Støtter både ett og to spørsmål (bakoverkompatibelt)
      if (securityData.q2 && securityData.a2) {
        // Gammel versjon med to spørsmål
        return (
          securityData.a1 === a1.trim().toLowerCase() &&
          securityData.a2 === a2.trim().toLowerCase()
        );
      } else {
        // Ny versjon med kun ett spørsmål
        return securityData.a1 === a1.trim().toLowerCase();
      }
    } catch (error) {
      console.error('Failed to verify security answers:', error);
      return false;
    }
  };

  const getSecurityQuestions = async (): Promise<{ q1: string; q2: string } | null> => {
    try {
      const stored = await AsyncStorage.getItem('@security_questions');
      if (!stored) return null;
      
      const securityData = JSON.parse(stored);
      return { q1: securityData.q1, q2: securityData.q2 };
    } catch (error) {
      console.error('Failed to get security questions:', error);
      return null;
    }
  };

  const resetPinWithSecurity = async (newPin: string): Promise<void> => {
    try {
      await LocalStorage.setPinCode(newPin);
    } catch (error) {
      console.error('Failed to reset PIN:', error);
      throw error;
    }
  };

  const authenticateWithBiometric = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'web') {
        return false;
      }
      
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Logg inn med biometri',
        cancelLabel: 'Bruk PIN',
        disableDeviceFallback: true,
        fallbackLabel: 'Bruk PIN',
      });
      
      if (result.success) {
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Biometric auth failed:', error);
      return false;
    }
  };

  const authenticateWithPin = async (pin: string): Promise<boolean> => {
    try {
      const isValid = await LocalStorage.verifyPinCode(pin);
      if (isValid) {
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('PIN auth failed:', error);
      return false;
    }
  };

  const lockApp = async () => {
    // Clear "stay logged in" when user explicitly locks the app
    await AsyncStorage.removeItem('@stay_logged_in');
    setIsAuthenticated(false);
  };

  const loginSilently = async (): Promise<void> => {
    // Log in without requiring PIN/biometric - used for "stay logged in"
    setIsAuthenticated(true);
  };

  const updateProfile = async (updates: Partial<LocalUser>): Promise<void> => {
    try {
      const updated = await LocalStorage.updateUserProfile(updates);
      if (updated) {
        setUser(updated);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  };

  const changePinCode = async (oldPin: string, newPin: string): Promise<boolean> => {
    try {
      const isOldValid = await LocalStorage.verifyPinCode(oldPin);
      if (!isOldValid) {
        return false;
      }
      
      await LocalStorage.setPinCode(newPin);
      return true;
    } catch (error) {
      console.error('Failed to change PIN:', error);
      return false;
    }
  };

  const toggleBiometric = async (enable: boolean): Promise<void> => {
    try {
      if (enable) {
        // Re-check availability when enabling
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        
        console.log('toggleBiometric: enable=true, compatible=', compatible, 'enrolled=', enrolled);
        
        if (!compatible) {
          throw new Error('Enheten din støtter ikke biometrisk autentisering');
        }
        
        if (!enrolled) {
          throw new Error('Du må først sette opp Face ID eller Touch ID i telefonens innstillinger');
        }
        
        // Update availability state
        setBiometricAvailable(true);
      }
      
      await LocalStorage.setBiometricEnabled(enable);
      setBiometricEnabled(enable);
      console.log('toggleBiometric: Successfully set biometricEnabled to', enable);
    } catch (error) {
      console.error('Failed to toggle biometric:', error);
      throw error;
    }
  };

  const resetAllData = async (): Promise<void> => {
    try {
      await LocalStorage.clearAllData();
      setUser(null);
      setIsAuthenticated(false);
      setIsSetupComplete(false);
      setBiometricEnabled(false);
    } catch (error) {
      console.error('Failed to reset data:', error);
      throw error;
    }
  };

  const exportData = async (): Promise<object> => {
    return await LocalStorage.exportAllData();
  };

  const importData = async (data: any): Promise<void> => {
    await LocalStorage.importData(data);
    // Reload user profile
    const profile = await LocalStorage.getUserProfile();
    if (profile) {
      setUser(profile);
    }
  };

  const value: LocalAuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    isSetupComplete,
    biometricAvailable,
    biometricEnabled,
    setupAccount,
    authenticateWithBiometric,
    authenticateWithPin,
    loginSilently,
    lockApp,
    updateProfile,
    changePinCode,
    toggleBiometric,
    resetAllData,
    exportData,
    importData,
    verifySecurityAnswers,
    getSecurityQuestions,
    resetPinWithSecurity,
  };

  return (
    <LocalAuthContext.Provider value={value}>
      {children}
    </LocalAuthContext.Provider>
  );
}

export function useLocalAuth() {
  const context = useContext(LocalAuthContext);
  if (context === undefined) {
    throw new Error('useLocalAuth must be used within a LocalAuthProvider');
  }
  return context;
}

export default LocalAuthContext;
