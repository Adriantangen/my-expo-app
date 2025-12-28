import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { translations } from './translations';

i18n
  .use(initReactI18next)
  .init({
    resources: Object.fromEntries(
      Object.entries(translations).map(([lang, trans]) => [
        lang,
        { translation: trans },
      ])
    ),
    lng: 'no',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
