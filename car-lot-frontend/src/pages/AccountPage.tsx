// Page at /account: who I am, and change my own password (any role).
import { CircleCheck, KeyRound, Lock, Phone, Save, TriangleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import { changeMyPassword } from '../api/users'
import { useAuth } from '../auth/AuthContext'
import PasswordInput from '../ui/PasswordInput'
import { initials } from '../utils/text'
import './UserPages.css'
import { t } from '../i18n'

export default function AccountPage() {
  const { me, session } = useAuth()

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const mismatch = again !== '' && again !== next

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setDone(false)
    if (next !== again) {
      setError(t('The two new passwords are not the same.'))
      return
    }
    setSaving(true)
    try {
      await changeMyPassword(current, next)
      setCurrent('')
      setNext('')
      setAgain('')
      setDone(true)
    } catch (e) {
      // e.g. "Current password is incorrect": what was typed is kept
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      setSaving(false)
    }
  }

  const roleName = session?.role === 'OWNER' ? t('Owner') : t('Worker')

  return (
    <main className="page page--narrow">
      <header className="page-head">
        <div>
          <h1>{t('My account')}</h1>
          <p>{t('Your details and your password.')}</p>
        </div>
      </header>

      <div className="ud-stack">
        <section className="card ud-me">
          {me ? (
            <>
              <span className="ud-avatar" aria-hidden="true">
                {initials(me.fullName)}
              </span>
              <div className="ud-me__text">
                <h2>{me.fullName}</h2>
                <p>
                  <Phone size={15} />
                  {me.phone}
                </p>
              </div>
              <span className={`user-card__role${me.role === 'OWNER' ? ' is-owner' : ''}`}>{roleName}</span>
            </>
          ) : (
            <div className="skeleton ud-skeleton ud-skeleton--head" aria-busy="true" />
          )}
        </section>

        <form className="card form-card" onSubmit={handleSubmit}>
          <h2 className="card__title">
            <KeyRound size={18} />
            {t('Change password')}
          </h2>

          <div className="form-grid">
            <PasswordInput
              label={t('Current password *')}
              autoComplete="current-password"
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
            <span aria-hidden="true" className="ud-spacer" />
            <PasswordInput
              label={t('New password *')}
              placeholder={t('At least 6 characters')}
              minLength={6}
              autoComplete="new-password"
              required
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
            <PasswordInput
              label={t('Repeat the new password *')}
              minLength={6}
              autoComplete="new-password"
              required
              hint={mismatch ? t('Not the same yet') : undefined}
              value={again}
              onChange={(e) => setAgain(e.target.value)}
            />
          </div>

          {error && (
            <p className="alert" role="alert">
              <TriangleAlert size={18} />
              {error}
            </p>
          )}

          {done && (
            <p className="alert alert--ok" role="status">
              <CircleCheck size={18} />
              {t('Password changed. Use the new one the next time you log in.')}
            </p>
          )}

          <div className="ud-submit">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Lock size={18} /> : <Save size={18} />}
              {saving ? t('Saving…') : t('Change password')}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
