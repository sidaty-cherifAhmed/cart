// The form for an expense. It doesn't know if it is adding or editing:
// the page gives it the starting values and what to do on submit.
import { Banknote, FileText, Save, TriangleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import CarPicker from '../ui/CarPicker'
import DatePicker from '../ui/DatePicker'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import { CATEGORIES, todayIso } from '../utils/expense'
import { emptyExpenseForm, toExpenseRequest, type ExpenseFormValues } from '../utils/expenseForm'
import type { ExpenseRequest } from '../types/expense'
import './ExpenseForm.css'
import { t } from '../i18n'

interface Props {
  initial?: ExpenseFormValues
  submitLabel: string
  cancelTo: string // where the Cancel button goes
  onSubmit: (request: ExpenseRequest) => Promise<void>
}

export default function ExpenseForm({ initial, submitLabel, cancelTo, onSubmit }: Props) {
  const [values, setValues] = useState(initial ?? emptyExpenseForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [today] = useState(todayIso) // the last day that can be chosen: the backend refuses the future

  function set<K extends keyof ExpenseFormValues>(field: K, value: ExpenseFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    const request = toExpenseRequest(values)
    if (typeof request === 'string') {
      setError(request)
      return
    }

    setSaving(true)
    try {
      await onSubmit(request)
      // On success the page navigates away, so there is nothing to reset here
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="card form-card">
        <CarPicker label={t('Car *')} value={values.car} onChange={(car) => set('car', car)} />

        <div className="field">
          <span className="field__label">{t('Category *')}</span>
          <Segmented
            className="exf-cats"
            variant="chips"
            ariaLabel={t('Category')}
            value={values.category}
            onChange={(category) => set('category', category)}
            options={CATEGORIES.map(({ value, label, icon }) => ({ value, label, icon }))}
          />
        </div>

        <div className="form-grid">
          <Input
            label={t('Amount *')}
            icon={Banknote}
            suffix={t('MRU')}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="15000"
            required
            value={values.amount}
            onChange={(e) => set('amount', e.target.value)}
          />
          <DatePicker label={t('Date')} max={today} value={values.spentAt} onChange={(spentAt) => set('spentAt', spentAt)} />
        </div>

        <Input
          label={t('Description')}
          icon={FileText}
          maxLength={255}
          placeholder={t('What was it for? (optional)')}
          autoComplete="off"
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </section>

      {error && (
        <p className="alert" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}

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
