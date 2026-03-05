import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Only import English as default - other languages loaded on demand
import { en } from './locales/en';

// Language loader map - dynamic imports for lazy loading
const languageLoaders: Record<string, () => Promise<{ [key: string]: any }>> = {
  no: () => import('./locales/no').then(m => m.no),
  en: () => Promise.resolve(en), // Already loaded
  de: () => import('./locales/de').then(m => m.de),
  fr: () => import('./locales/fr').then(m => m.fr),
  es: () => import('./locales/es').then(m => m.es),
  ru: () => import('./locales/ru').then(m => m.ru),
  ar: () => import('./locales/ar').then(m => m.ar),
  pl: () => import('./locales/pl').then(m => m.pl),
  sv: () => import('./locales/sv').then(m => m.sv),
  da: () => import('./locales/da').then(m => m.da),
  it: () => import('./locales/it').then(m => m.it),
  fi: () => import('./locales/fi').then(m => m.fi),
  nl: () => import('./locales/nl').then(m => m.nl),
};

// Track which languages are loaded
const loadedLanguages = new Set<string>(['en']);

// Load a language dynamically
export async function loadLanguage(lang: string): Promise<boolean> {
  if (loadedLanguages.has(lang)) {
    return true; // Already loaded
  }

  const loader = languageLoaders[lang];
  if (!loader) {
    console.warn(`No loader found for language: ${lang}`);
    return false;
  }

  try {
    const translations = await loader();
    i18n.addResourceBundle(lang, 'translation', translations, true, true);
    loadedLanguages.add(lang);
    return true;
  } catch (error) {
    console.error(`Failed to load language ${lang}:`, error);
    return false;
  }
}

// Initialize with only English
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
