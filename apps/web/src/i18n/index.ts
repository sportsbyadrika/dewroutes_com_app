import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ml from './locales/ml.json';

export const SUPPORTED_LANGUAGES = ['en', 'ml'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const stored = (typeof localStorage !== 'undefined' && localStorage.getItem('dw_lang')) || 'en';

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ml: { translation: ml },
  },
  lng: SUPPORTED_LANGUAGES.includes(stored as AppLanguage) ? stored : 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export function setLanguage(lang: AppLanguage) {
  void i18n.changeLanguage(lang);
  if (typeof localStorage !== 'undefined') localStorage.setItem('dw_lang', lang);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

export default i18n;
