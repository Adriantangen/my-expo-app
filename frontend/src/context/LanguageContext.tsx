import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState('no');
  const { i18n } = useTranslation();
  const { user, updateProfile } = useAuth();

  useEffect(() => {
    loadLanguage();
  }, []);

  useEffect(() => {
    if (user?.preferred_language && user.preferred_language !== language) {
      setLanguageState(user.preferred_language);
      i18n.changeLanguage(user.preferred_language);
    }
  }, [user?.preferred_language]);

  const loadLanguage = async () => {
    try {
      const storedLang = await AsyncStorage.getItem('preferred_language');
      if (storedLang) {
        setLanguageState(storedLang);
        i18n.changeLanguage(storedLang);
      }
    } catch (e) {
      console.log('Failed to load language:', e);
    }
  };

  const setLanguage = async (lang: string) => {
    setLanguageState(lang);
    i18n.changeLanguage(lang);
    await AsyncStorage.setItem('preferred_language', lang);
    
    if (user) {
      try {
        await updateProfile({ preferred_language: lang } as any);
      } catch (e) {
        console.log('Failed to update language preference:', e);
      }
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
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
