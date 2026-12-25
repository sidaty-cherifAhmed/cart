// Login screen: sends the form to useAuth().login and shows loading / errors.
import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import LanguageSwitch from '../components/LanguageSwitch'
import './LoginPage.css'
import { t } from '../i18n'

export default function LoginPage() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // stop the browser from reloading the page
    setError('')
    setLoading(true)
    try {
      await login(phone.trim(), password)
      // Success: the session is saved. Step 5 moves the user to the app.
    } catch (e) {
      // ApiError carries the backend message, e.g. "Invalid phone or password"
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      setLoading(false) // always re-enable the button
    }
  }

  return (
    // The car photo is the page background (set in the CSS)
    <main className="login">
      <div className="login__brand">
        <span className="login__dot" aria-hidden="true" />
        {t('Car Lot')}
      </div>

      <LanguageSwitch className="login__lang" />

      <form className="sheet" onSubmit={handleSubmit}>
        <h1 className="sheet__title">{t('Sign in')}</h1>
        <p className="sheet__hint">{t('Enter your phone number and password.')}</p>

        <label className="lf">
          <span className="lf__label">{t('Phone')}</span>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="username"
            placeholder="22 33 44 55"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </label>

        <label className="lf">
          <span className="lf__label">{t('Password')}</span>
          <div className="lf__row">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="lf__toggle"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? t('Hide password') : t('Show password')}
            >
              {showPassword ? t('Hide') : t('Show')}
            </button>
          </div>
        </label>

        {error && (
          <p className="sheet__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="submit" disabled={loading}>
          {loading ? t('Signing in…') : t('Sign in')}
        </button>
      </form>
    </main>
  )
}
