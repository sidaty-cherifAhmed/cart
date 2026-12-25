// The form for the return of a car: the staff checks the car and writes what they found.
// While they type, it shows how many days that makes and the total the customer will owe. The server does the
// real counting and saves the total (the same rule), so this is a preview, written as such.
import { Banknote, Fuel, Gauge, NotebookText, Save, TriangleAlert, Wrench } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import type { Rental, ReturnRentalRequest } from '../types/rental'
import DateTimeField from '../ui/DateTimeField'
import Input, { Textarea } from '../ui/Input'
import { money, todayIso } from '../utils/expense'
import { countDays, daysText } from '../utils/rental'
import { emptyReturnForm, toReturnRequest, type ReturnValues } from '../utils/rentalForm'
import './ReturnRentalForm.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

interface Props {
  rental: Rental
  cancelTo: string
  onSubmit: (request: ReturnRentalRequest) => Promise<void>
}

// A whole number from a box, or 0 when it is empty or not a number (for the preview only)
const toNumber = (text: string) => {
  const n = Number(text)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

export default function ReturnRentalForm({ rental, cancelTo, onSubmit }: Props) {
  const [values, setValues] = useState<ReturnValues>(emptyReturnForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [today] = useState(todayIso) // the last day that can be chosen: the backend refuses the future

  function set<K extends keyof ReturnValues>(field: K, value: ReturnValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    const request = toReturnRequest(values, rental)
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

  // The preview: days x rate + damage + fuel
  const returned = values.returnedAt ? new Date(values.returnedAt) : null
  const days = returned && returned > new Date(rental.startAt) ? countDays(new Date(rental.startAt), returned) : returned ? 1 : null
  const damage = toNumber(values.damageAmount)
  const fuel = toNumber(values.fuelCharge)
  const estimate = days === null ? null : days * rental.dailyRate + damage + fuel

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="card form-card">
        <DateTimeField label={t('Came back on *')} max={today} value={values.returnedAt} onChange={(next) => set('returnedAt', next)} />

        <div className="form-grid">
          <Input
            label={t('Mileage now *')}
            icon={Gauge}
            suffix={t('km')}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder={String(rental.startMileageKm)}
            hint={t('It was {{km}} km when the car left.', { km: num(rental.startMileageKm) })}
            required
            value={values.endMileage}
            onChange={(e) => set('endMileage', e.target.value)}
          />
          <Input
            label={t('Fuel now')}
            icon={Fuel}
            suffix="%"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="100"
            hint={rental.startFuelPercent !== null ? t('It was {{percent}}% when the car left.', { percent: rental.startFuelPercent }) : t('Optional.')}
            value={values.endFuel}
            onChange={(e) => set('endFuel', e.target.value)}
          />
        </div>

        <div className="form-grid">
          <Input
            label={t('Damage to pay')}
            icon={Wrench}
            suffix={t('MRU')}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="0"
            value={values.damageAmount}
            onChange={(e) => set('damageAmount', e.target.value)}
          />
          <Input
            label={t('Missing fuel to pay')}
            icon={Banknote}
            suffix={t('MRU')}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="0"
            value={values.fuelCharge}
            onChange={(e) => set('fuelCharge', e.target.value)}
          />
        </div>

        <div className="field">
          <span className="field__label rf-label">
            <NotebookText size={15} />
            {t('What was found')}
          </span>
          <Textarea
            rows={2}
            placeholder={t('Scratches, a broken light, the state of the car… (optional)')}
            value={values.damageNotes}
            onChange={(e) => set('damageNotes', e.target.value)}
          />
        </div>
      </section>

      {/* The preview: what the customer will owe, so the staff can say it out loud before saving */}
      {estimate !== null && days !== null && (
        <section className="rf-total" aria-label={t('Preview of the total')} aria-live="polite">
          <p>
            {daysText(days)} × {money(rental.dailyRate)}
            {damage > 0 && <> + {t('damage')} {money(damage)}</>}
            {fuel > 0 && <> + {t('fuel')} {money(fuel)}</>}
          </p>
          <strong>
            {num(estimate)} <span>{t('MRU')}</span>
          </strong>
          <small>{t('The server counts the days again and saves the final total.')}</small>
        </section>
      )}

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
          {saving ? t('Saving…') : t('Save the return')}
        </button>
      </div>
    </form>
  )
}
