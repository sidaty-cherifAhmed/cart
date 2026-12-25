// The form for a sale. It doesn't know if it is reserving a car or editing a sale:
// the page gives it the starting values and what to do on submit.
// When reserving, the car and the customer are chosen here. When editing they are fixed (the backend does not
// let a sale change car or customer: cancel it and make a new one), so they are only shown.
import { Banknote, CarFront, NotebookText, Save, TriangleAlert, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import CarPicker from '../ui/CarPicker'
import CustomerPicker from '../ui/CustomerPicker'
import DatePicker from '../ui/DatePicker'
import Input, { Textarea } from '../ui/Input'
import Segmented from '../ui/Segmented'
import { money, todayIso } from '../utils/expense'
import { TERMS } from '../utils/sale'
import { emptySaleForm, toSaleRequest, toUpdateSaleRequest, type SaleFormValues } from '../utils/saleForm'
import type { SaleRequest, UpdateSaleRequest } from '../types/sale'
import './SaleForm.css'
import { t } from '../i18n'

type Props = {
  initial?: SaleFormValues
  submitLabel: string
  cancelTo: string // where the Cancel button goes
} & (
  | { mode: 'reserve'; onSubmit: (request: SaleRequest) => Promise<void> }
  | { mode: 'edit'; paidSoFar: number; onSubmit: (request: UpdateSaleRequest) => Promise<void> }
)

export default function SaleForm(props: Props) {
  const { initial, submitLabel, cancelTo } = props
  const editing = props.mode === 'edit'

  const [values, setValues] = useState(initial ?? emptySaleForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [today] = useState(todayIso) // the first day that can be chosen as the due date: the backend refuses the past

  function set<K extends keyof SaleFormValues>(field: K, value: SaleFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  // Sends the request; if the backend refuses, its message is shown and the form stays open
  async function save(send: () => Promise<void>) {
    setSaving(true)
    try {
      await send()
      // On success the page navigates away, so there is nothing to reset here
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    // The two modes build different requests, so each branch is checked on its own
    if (props.mode === 'edit') {
      const { onSubmit } = props
      const request = toUpdateSaleRequest(values)
      if (typeof request === 'string') setError(request)
      else void save(() => onSubmit(request))
    } else {
      const { onSubmit } = props
      const request = toSaleRequest(values)
      if (typeof request === 'string') setError(request)
      else void save(() => onSubmit(request))
    }
  }

  const asking = values.car?.askingPrice
  const priceHint = editing
    ? props.paidSoFar > 0
      ? t('Cannot be lower than the money already paid: {{amount}}.', { amount: money(props.paidSoFar) })
      : undefined
    : asking != null
      ? t('Left empty, the asking price is used: {{amount}}.', { amount: money(asking) })
      : values.car
        ? t('This car has no asking price: enter the price.')
        : t('Left empty, the car’s asking price is used.')

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="card form-card">
        {editing ? (
          <dl className="sf-fixed">
            <div>
              <dt>
                <CarFront size={17} />
                {t('Car')}
              </dt>
              <dd>
                {values.car?.name}
                {values.car?.plate && <small>{values.car.plate}</small>}
              </dd>
            </div>
            <div>
              <dt>
                <UserRound size={17} />
                {t('Customer')}
              </dt>
              <dd>
                {values.customer?.name}
                <small>{values.customer?.phone}</small>
              </dd>
            </div>
          </dl>
        ) : (
          <>
            <CarPicker label={t('Car *')} use="sale" value={values.car} onChange={(car) => set('car', car)} />
            <CustomerPicker label={t('Customer *')} hideBlacklisted value={values.customer} onChange={(customer) => set('customer', customer)} />
          </>
        )}

        <div className="field">
          <span className="field__label">{t('How will they pay? *')}</span>
          <Segmented
            className="sf-terms"
            ariaLabel="Payment terms"
            value={values.terms}
            onChange={(terms) => set('terms', terms)}
            options={TERMS.map(({ value, label, icon }) => ({ value, label, icon }))}
          />
        </div>

        <div className="form-grid">
          <Input
            label={editing ? t('Sale price *') : t('Sale price')}
            icon={Banknote}
            suffix={t('MRU')}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder={asking != null ? String(asking) : '680000'}
            required={editing}
            hint={priceHint}
            value={values.price}
            onChange={(e) => set('price', e.target.value)}
          />
          {values.terms === 'INSTALLMENT' && (
            <DatePicker
              label={t('Balance due date')}
              placeholder={t('When the rest is due')}
              min={today}
              value={values.dueDate}
              onChange={(dueDate) => set('dueDate', dueDate)}
            />
          )}
        </div>

        <div className="field">
          <span className="field__label sf-label">
            <NotebookText size={15} />
            {t('Notes')}
          </span>
          <Textarea
            rows={3}
            maxLength={500}
            placeholder={t('Anything worth remembering about this sale (optional)')}
            value={values.notes}
            onChange={(e) => set('notes', e.target.value)}
          />
        </div>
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
