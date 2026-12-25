// Two small buttons: العربية | Français. Each name is written in its own language, so anyone can find theirs.
// The choice is saved, and the page direction (right-to-left or left-to-right) changes with it (see i18n/index.ts).
// On the narrow tablet rail the short names (ع / FR) are used.
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../i18n'
import './LanguageSwitch.css'

const SHORT = { ar: 'ع', fr: 'FR' } as const

export default function LanguageSwitch({ className = '' }: { className?: string }) {
  const { t, i18n } = useTranslation()

  // A reload draws everything again in the new language: texts, numbers, dates and charts, also the ones built outside React
  async function choose(code: string) {
    if (code === i18n.language) return
    await i18n.changeLanguage(code)
    window.location.reload()
  }

  return (
    <div className={`lang ${className}`} role="group" aria-label={t('language.label')}>
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={i18n.language === code ? 'is-on' : ''}
          aria-pressed={i18n.language === code}
          aria-label={t(`language.${code}`)}
          onClick={() => choose(code)}
        >
          <span className="lang__long">{t(`language.${code}`)}</span>
          <span className="lang__short">{SHORT[code]}</span>
        </button>
      ))}
    </div>
  )
}
