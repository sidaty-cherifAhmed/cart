// Numbers and dates in the chosen language. Digits are always 0-9 (also in Arabic), as the owner decided.
// Arabic uses "," between thousands (50,000); French uses a space (50 000).
// These functions read the language when they are called, so every screen uses one place for it.
import i18n from './index'

const locale = () => (i18n.language === 'fr' ? 'fr-FR' : 'ar-u-nu-latn')

export const num = (value: number) => value.toLocaleString(locale())

export const dateText = (date: Date, options: Intl.DateTimeFormatOptions) => date.toLocaleDateString(locale(), options)

export const formatTime = (date: Date) => date.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
