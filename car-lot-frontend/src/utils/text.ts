import { t } from '../i18n'
// Small text helpers shared by several screens.

// plural(1, 'day') -> "1 day", plural(3, 'day') -> "3 days". Only for words that just add an "s".
export function plural(count: number, word: string): string {
  return t(`{{count}} ${word}`, { count })
}

// "Mohamed Ould Ahmed" -> "MO", "Aicha" -> "A". Used inside the round avatars (customers, team).
export function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
}
