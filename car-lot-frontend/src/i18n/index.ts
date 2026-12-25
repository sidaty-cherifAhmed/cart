// Languages of the app: Arabic (right-to-left) and French (left-to-right).
// The chosen language is remembered in the browser, and the page direction follows it.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './ar.json'
import fr from './fr.json'

export const LANGUAGES = ['ar', 'fr'] as const
export type Language = (typeof LANGUAGES)[number]

const DEFAULT_LANGUAGE: Language = 'ar'
const STORAGE_KEY = 'car-lot-language'

export const isRtl = (language: string) => language === 'ar'

function savedLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'ar' || saved === 'fr') return saved
  } catch {
    // storage blocked: use the default
  }
  return DEFAULT_LANGUAGE
}

// The <html> tag tells the browser the language and the direction: this flips the whole page
function applyToPage(language: string) {
  document.documentElement.lang = language
  document.documentElement.dir = isRtl(language) ? 'rtl' : 'ltr'
}

i18n.use(initReactI18next).init({
  resources: { ar: { translation: ar }, fr: { translation: fr } },
  lng: savedLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  keySeparator: false, // the key is the English sentence: it has dots and colons in it
  nsSeparator: false,
  returnEmptyString: false,
  // While developing: a text without a translation is remembered in window.__missingTexts, to be found and fixed
  saveMissing: import.meta.env.DEV,
  missingKeyHandler: (_languages, _namespace, key) => {
    const w = window as unknown as { __missingTexts?: string[] }
    ;(w.__missingTexts ??= []).push(key)
  },
  interpolation: { escapeValue: false }, // React already escapes
})

applyToPage(i18n.language)

i18n.on('languageChanged', (language) => {
  applyToPage(language)
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // not saved: the choice lasts until the page is closed
  }
})

export default i18n

// The text of the screen. The key is the English sentence; the Arabic and French files hold its translation.
// `t('{{count}} days', { count: 3 })` picks the plural form of the language.
// The language is read when the app starts, and changing it reloads the page (see LanguageSwitch), so `t` can also be
// used at the top of a file, outside React.
export const t = (key: string, options?: Record<string, unknown>): string => String(i18n.t(key, { ...options }))
