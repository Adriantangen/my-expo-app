import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { useLocalAuth } from './LocalAuthContext';
import { loadLanguage as loadLanguageBundle } from '../i18n';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => Promise<void>;
  forceRefresh: number; // Counter to force re-renders
  isLoading: boolean; // Loading state for language switch
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState('en');
  const [forceRefresh, setForceRefresh] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { i18n } = useTranslation();
  const { user, updateProfile } = useLocalAuth();

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  useEffect(() => {
    if (user?.language && user.language !== language) {
      switchLanguage(user.language);
    }
  }, [user?.language]);

  // Load language bundle and switch to it
  const switchLanguage = async (lang: string) => {
    setIsLoading(true);
    try {
      // Load the language bundle if not already loaded
      await loadLanguageBundle(lang);
      
      // Switch i18n to the new language
      await i18n.changeLanguage(lang);
      setLanguageState(lang);
      
      // Force re-render of all components
      setForceRefresh(prev => prev + 1);
    } catch (e) {
      console.log('Failed to switch language:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSavedLanguage = async () => {
    try {
      const storedLang = await AsyncStorage.getItem('preferred_language');
      if (storedLang && storedLang !== 'en') {
        await switchLanguage(storedLang);
      }
    } catch (e) {
      console.log('Failed to load language:', e);
    }
  };

  const setLanguage = useCallback(async (lang: string) => {
    // Lagre språket først
    await AsyncStorage.setItem('preferred_language', lang);
    
    // Bytt språk i appen
    await switchLanguage(lang);
    
    // Oppdater brukerprofilen hvis bruker finnes
    if (user) {
      try {
        await updateProfile({ language: lang });
      } catch (e) {
        console.log('Failed to update language preference:', e);
      }
    }
  }, [user, updateProfile]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, forceRefresh, isLoading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
