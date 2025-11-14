import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import tr from './locales/tr.json'

// Get saved language from old 'language' key or default to 'en'
const savedLanguage = localStorage.getItem('language') || localStorage.getItem('i18nextLng') || 'en'

// Clean up old 'language' key - we'll only use i18nextLng
localStorage.removeItem('language')

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      tr: { translation: tr }
    },
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })

export default i18n
