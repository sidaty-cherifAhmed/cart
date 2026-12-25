// A password field with a lock icon and an eye button that shows or hides what you typed.
// Usage: <PasswordInput label="Password *" value=... onChange=... minLength={6} />
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState, type InputHTMLAttributes } from 'react'
import { t } from '../i18n'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  hint?: string
}

export default function PasswordInput({ label, hint, ...inputProps }: Props) {
  const [shown, setShown] = useState(false)

  return (
    <label className="field">
      {label && <span className="field__label">{label}</span>}
      <span className="input input--icon input--toggle">
        <Lock size={18} />
        {/* 72 characters is the longest password the backend accepts */}
        <input {...inputProps} type={shown ? 'text' : 'password'} maxLength={72} />
        <button
          type="button"
          className="input__toggle"
          onClick={() => setShown((value) => !value)}
          aria-label={shown ? t('Hide password') : t('Show password')}
          aria-pressed={shown}
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}
