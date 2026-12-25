// The form for a customer's details. It doesn't know if it is adding or editing:
// the page gives it the starting values and what to do on submit.
// (The ID and license photos are not here: they are uploaded from the customer's page, step 10.)
import { FileBadge, IdCard, NotebookText, Phone, Save, TriangleAlert, User, UserRound } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import Input, { Textarea } from '../ui/Input'
import { EMPTY_CUSTOMER_FORM, type CustomerFormValues } from '../utils/customerForm'
import { t } from '../i18n'

interface Props {
  initial?: CustomerFormValues
  submitLabel: string
  cancelTo: string // where the Cancel button goes
  onSubmit: (values: CustomerFormValues) => Promise<void>
}

export default function CustomerForm({ initial = EMPTY_CUSTOMER_FORM, submitLabel, cancelTo, onSubmit }: Props) {
  const [values, setValues] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Shortcut for the inputs: <Input {...text('fullName')} />
  function text(field: keyof CustomerFormValues) {
    return {
      value: values[field],
      onChange: (e: ChangeEvent<HTMLInputElement>) => setValues((current) => ({ ...current, [field]: e.target.value })),
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSubmit(values)
      // On success the page navigates away, so there is nothing to reset here
    } catch (e) {
      // e.g. "A customer with this phone already exists": everything typed is kept
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="card form-card">
        <h2 className="card__title">
          <UserRound size={18} />
          {t('Identity')}
        </h2>
        <div className="form-grid">
          <Input
            label={t('Full name *')}
            icon={User}
            placeholder="Mohamed Ould Ahmed"
            maxLength={100}
            autoComplete="off"
            required
            {...text('fullName')}
          />
          <Input
            label={t('Phone *')}
            icon={Phone}
            type="tel"
            inputMode="tel"
            placeholder="22 33 44 55"
            maxLength={20}
            required
            {...text('phone')}
          />
          <Input label={t('National ID')} icon={IdCard} maxLength={20} {...text('nationalId')} />
          <Input label={t('License number')} icon={FileBadge} maxLength={30} {...text('licenseNumber')} />
        </div>
      </section>

      <section className="card form-card">
        <h2 className="card__title">
          <NotebookText size={18} />
          {t('Notes')}
        </h2>
        <Textarea
          rows={4}
          placeholder={t('Anything worth remembering about this customer')}
          value={values.notes}
          onChange={(e) => setValues((current) => ({ ...current, notes: e.target.value }))}
        />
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
