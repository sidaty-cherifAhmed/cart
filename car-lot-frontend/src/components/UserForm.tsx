// The form for a staff account. One form, two jobs:
//  - "add":  name, phone, the first password and the role (worker or owner)
//  - "edit": name and phone only (passwords have their own buttons)
// The page gives it the starting values and what to do on submit.
import { Crown, Phone, Save, TriangleAlert, User, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import type { Role } from '../types/user'
import Input from '../ui/Input'
import PasswordInput from '../ui/PasswordInput'
import Segmented, { type SegmentOption } from '../ui/Segmented'
import { t } from '../i18n'

export interface UserFormValues {
  fullName: string
  phone: string
  password: string // only used when adding
  role: Role // only used when adding: a role cannot be changed afterwards
}

interface Props {
  mode: 'add' | 'edit'
  initial?: UserFormValues
  submitLabel: string
  cancelTo: string // where the Cancel button goes
  onSubmit: (values: UserFormValues) => Promise<void>
}

const EMPTY: UserFormValues = { fullName: '', phone: '', password: '', role: 'WORKER' }

const ROLE_OPTIONS: SegmentOption<Role>[] = [
  { value: 'WORKER', label: t('Worker'), icon: User },
  { value: 'OWNER', label: t('Owner'), icon: Crown },
]

export default function UserForm({ mode, initial = EMPTY, submitLabel, cancelTo, onSubmit }: Props) {
  const [values, setValues] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(field: 'fullName' | 'phone' | 'password', value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSubmit({ ...values, fullName: values.fullName.trim(), phone: values.phone.trim() })
      // On success the page navigates away, so there is nothing to reset here
    } catch (e) {
      // e.g. "A user with this phone already exists": everything typed is kept
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="card form-card">
        <h2 className="card__title">
          <UserRound size={18} />
          {t('Account')}
        </h2>
        <div className="form-grid">
          <Input
            label={t('Full name *')}
            icon={User}
            placeholder="Ahmed Ould Salem"
            maxLength={100}
            autoComplete="off"
            required
            value={values.fullName}
            onChange={(e) => set('fullName', e.target.value)}
          />
          <Input
            label={t('Phone *')}
            icon={Phone}
            type="tel"
            inputMode="tel"
            placeholder="22 33 44 55"
            maxLength={20}
            autoComplete="off"
            required
            // The phone is the login name: say what happens when it changes
            hint={
              mode === 'edit'
                ? t('It is the login name. If you change it, this person must log in again.')
                : t('It is the login name.')
            }
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
          {mode === 'add' && (
            <PasswordInput
              label={t('Password *')}
              placeholder={t('At least 6 characters')}
              hint={t('Tell the person this password. They can change it after logging in.')}
              minLength={6}
              autoComplete="new-password"
              required
              value={values.password}
              onChange={(e) => set('password', e.target.value)}
            />
          )}
        </div>

        {/* The role is chosen once, here. The backend cannot change it later. */}
        {mode === 'add' && (
          <div className="field">
            <span className="field__label">{t('Role *')}</span>
            <Segmented
              ariaLabel={t('Role')}
              value={values.role}
              onChange={(role) => setValues((current) => ({ ...current, role }))}
              options={ROLE_OPTIONS}
            />
            <span className="field__hint">
              {values.role === 'OWNER'
                ? t('An owner can manage accounts. An owner account cannot be deactivated.')
                : t('A worker cannot add or switch off accounts.')}
            </span>
          </div>
        )}
      </section>

      {error && (
        <p className="alert" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}

      {/* Stays at the bottom of the screen while you scroll */}
      <div className="form-bar">
        <Link to={cancelTo} className="btn">
          {t('Cancel')}
        </Link>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          <Save size={18} />
          {saving ? t('Saving…') : submitLabel}
        </button>
      </div>
    </form>
  )
}
