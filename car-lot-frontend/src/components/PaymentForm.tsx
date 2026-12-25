// The form for recording a payment (or a refund) on a sale or a rental. The page gives it a PaymentTarget
// (what is being paid) and what to do on submit.
// It shows what is left to pay, so the person sees the limit before the backend has to refuse.
import { Banknote, Hash, NotebookText, Save, TriangleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import type { PaymentRequest } from '../types/payment'
import DatePicker from '../ui/DatePicker'
import Input, { Textarea } from '../ui/Input'
import Segmented from '../ui/Segmented'
import { money, todayIso } from '../utils/expense'
import { allowsReference, METHODS, needsReference, typeLabel } from '../utils/payment'
import { emptyPaymentForm, toPaymentRequest, type PaymentFormValues, type PaymentTarget } from '../utils/paymentForm'
import './PaymentForm.css'
import { t } from '../i18n'

interface Props {
  target: PaymentTarget
  cancelTo: string // where the Cancel button goes
  onSubmit: (request: PaymentRequest) => Promise<void>
}

export default function PaymentForm({ target, cancelTo, onSubmit }: Props) {
  const [values, setValues] = useState(() => emptyPaymentForm(target))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [today] = useState(todayIso) // the last day that can be chosen: the backend refuses the future

  function set<K extends keyof PaymentFormValues>(field: K, value: PaymentFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    const request = toPaymentRequest(values, target)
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

  const isRefund = values.type === 'REFUND'
  // The most this entry can be: what is left to pay, or (for a refund) what was paid
  const limit = isRefund ? target.paid : target.remaining

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="pf-sum" aria-label={t('Where the payments stand')}>
        <div>
          <span>{target.totalLabel}</span>
          <strong>{money(target.total)}</strong>
        </div>
        <div>
          <span>{t('Paid')}</span>
          <strong>{money(target.paid)}</strong>
        </div>
        <div>
          <span>{t('Remaining')}</span>
          <strong>{money(target.remaining)}</strong>
        </div>
      </section>

      <section className="card form-card">
        {/* With only one possible type (a refund on a cancelled sale, a rental fee) there is nothing to choose */}
        {target.types.length > 1 && (
          <div className="field">
            <span className="field__label">{t('Type *')}</span>
            <Segmented
              className="pf-chips"
              variant="chips"
              ariaLabel="Payment type"
              value={values.type}
              onChange={(type) => set('type', type)}
              options={target.types.map((type) => ({ value: type, label: typeLabel(type) }))}
            />
          </div>
        )}

        <div className="field">
          <Input
            label={t('Amount *')}
            icon={Banknote}
            suffix={t('MRU')}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="100000"
            required
            value={values.amount}
            onChange={(e) => set('amount', e.target.value)}
          />
          {limit > 0 && (
            <button type="button" className="pf-fill" onClick={() => set('amount', String(limit))}>
              {isRefund ? t('Refund everything paid') : t('Pay everything left')}: {money(limit)}
            </button>
          )}
        </div>

        <div className="field">
          <span className="field__label">{t('Paid with *')}</span>
          <Segmented
            className="pf-chips"
            variant="chips"
            ariaLabel="Payment method"
            value={values.method}
            onChange={(method) => set('method', method)}
            options={METHODS.map(({ value, label, icon }) => ({ value, label, icon }))}
          />
        </div>

        {allowsReference(values.method) && (
          <Input
            label={needsReference(values.method) ? t('Transaction number *') : t('Transaction number')}
            icon={Hash}
            maxLength={50}
            autoComplete="off"
            placeholder={t('The number in the wallet app or on the bank slip')}
            value={values.reference}
            onChange={(e) => set('reference', e.target.value)}
          />
        )}

        <DatePicker label={t('Date')} max={today} value={values.paidOn} onChange={(paidOn) => set('paidOn', paidOn)} />

        <div className="field">
          <span className="pf-label">
            <NotebookText size={15} />
            {t('Notes')}
          </span>
          <Textarea
            rows={2}
            maxLength={255}
            placeholder={t('Optional')}
            value={values.notes}
            onChange={(e) => set('notes', e.target.value)}
          />
        </div>
      </section>

      {/* A payment cannot be changed or deleted later: this is the one place to get it right */}
      <p className="pf-note">{t('A payment cannot be edited or deleted after it is saved. If you make a mistake, record a refund.')}</p>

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
          {saving ? t('Saving…') : isRefund ? t('Record refund') : t('Record payment')}
        </button>
      </div>
    </form>
  )
}
