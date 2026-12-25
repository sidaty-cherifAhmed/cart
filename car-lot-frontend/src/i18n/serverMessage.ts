// Turns the English messages of the server ("Car not found") into the language of the screen.
// The list of known messages is in serverKeys.json; a part that changes is written {{name}}, for example
// "The refund is more than the money paid. Paid so far: {{amount}}". Unknown messages are shown as they come.
import { money } from '../utils/expense'
import { num } from './format'
import { t } from './index'
import i18n from './index'
import serverKeys from './serverKeys.json'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const patterns = (serverKeys as string[]).map((key) => {
  const names: string[] = []
  // escape first, then turn each \{\{name\}\} into a capture group
  const source = escape(key).replace(/\\\{\\\{(\w+)\\\}\\\}/g, (_, name: string) => {
    names.push(name)
    return '(.+?)'
  })
  return { key, names, re: new RegExp(`^${source}$`) }
})

// ACTIVE -> "Active", BANK_TRANSFER -> "Bank transfer": the same words as the screens, in the chosen language
function word(value: string): string {
  const english = value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ')
  return i18n.exists(english) ? t(english) : value
}

function param(name: string, value: string): string {
  if (name === 'status' || name === 'method') return word(value)
  if (name === 'type') return value === 'id' ? t('National ID') : value === 'license' ? t('License') : value
  if (name === 'amount' && /^-?\d+$/.test(value)) return money(Number(value))
  if (name === 'km' && /^\d+$/.test(value)) return `${num(Number(value))} ${t('km')}`
  return value
}

export function serverMessage(message: string): string {
  for (const { key, names, re } of patterns) {
    const match = re.exec(message)
    if (!match) continue
    const params: Record<string, string> = {}
    names.forEach((name, i) => (params[name] = param(name, match[i + 1])))
    return t(key, params)
  }
  return i18n.exists(message) ? t(message) : message
}
