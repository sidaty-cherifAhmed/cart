// The form for a rental. It doesn't know if it is opening one or editing one:
// the page gives it the starting values and what to do on submit.
// When opening, the car and the customer are chosen here. When editing they are fixed (the backend only lets an
// active rental change its expected return time and notes), so they are only shown.
import { Banknote, CarFront, CalendarClock, Fuel, Gauge, NotebookText, Save, TriangleAlert, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import type { Rental, RentalRequest, UpdateRentalRequest } from '../types/rental'
import CarPicker from '../ui/CarPicker'
import CustomerPicker from '../ui/CustomerPicker'
import DateTimeField from '../ui/DateTimeField'
import Input, { Textarea } from '../ui/Input'
import { money, todayIso } from '../utils/expense'
import { formatDateTime } from '../utils/sale'
import {
  emptyRentalForm,
  toRentalRequest,
  toUpdateRentalRequest,
  type EditRentalValues,
  type RentalFormValues,
} from '../utils/rentalForm'
import './SaleForm.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

type Props = { cancelTo: string; submitLabel: string } & (
  | { mode: 'open'; initial?: RentalFormValues; onSubmit: (request: RentalRequest) => Promise<void> }
  | { mode: 'edit'; rental: Rental; initial: EditRentalValues; onSubmit: (request: UpdateRentalRequest) => Promise<void> }
)

export default function RentalForm(props: Props) {
  const { cancelTo, submitLabel } = props
  const [today] = useState(todayIso) // the start cannot be after today; the return cannot be before today

  // Both modes share one state shape; the edit mode only uses two of the fields
  const [values, setValues] = useState<RentalFormValues>(() =>
    props.mode === 'open'
      ? (props.initial ?? emptyRentalForm())
      : { ...emptyRentalForm(), expectedReturnAt: props.initial.expectedReturnAt, notes: props.initial.notes },
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set<K extends keyof RentalFormValues>(field: K, value: RentalFormValues[K]) {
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

    if (props.mode === 'edit') {
      const { onSubmit } = props
      const request = toUpdateRentalRequest({ expectedReturnAt: values.expectedReturnAt, notes: values.notes }, props.rental)
      if (typeof request === 'string') setError(request)
      else void save(() => onSubmit(request))
    } else {
      const { onSubmit } = props
      const request = toRentalRequest(values)
      if (typeof request === 'string') setError(request)
      else void save(() => onSubmit(request))
    }
  }

  const car = values.car
  const rentalForEdit = props.mode === 'edit' ? props.rental : null

  return (
    <form className="form" onSubmit={handleSubmit}>
      <section className="card form-card">
        {rentalForEdit ? (
          <dl className="sf-fixed">
            <div>
              <dt>
                <CarFront size={17} />
                {t('Car')}
              </dt>
              <dd>
                {rentalForEdit.carName}
                {rentalForEdit.carPlateNumber && <small>{rentalForEdit.carPlateNumber}</small>}
              </dd>
            </div>
            <div>
              <dt>
                <UserRound size={17} />
                {t('Customer')}
              </dt>
              <dd>
                {rentalForEdit.customerName}
                <small>{rentalForEdit.customerPhone}</small>
              </dd>
            </div>
            <div>
              <dt>
                <CalendarClock size={17} />
                {t('Started')}
              </dt>
              <dd>
                {formatDateTime(rentalForEdit.startAt)}
                <small>{money(rentalForEdit.dailyRate)} / {t('day')}</small>
              </dd>
            </div>
          </dl>
        ) : (
          <>
            <CarPicker label={t('Car *')} use="rent" value={car} onChange={(next) => set('car', next)} />
            <CustomerPicker label={t('Customer *')} hideBlacklisted value={values.customer} onChange={(next) => set('customer', next)} />
            <DateTimeField label={t('Starts *')} max={today} value={values.startAt} onChange={(next) => set('startAt', next)} />
          </>
        )}

        <DateTimeField
          label={t('Car should come back *')}
          placeholder={t('Choose the day')}
          min={rentalForEdit ? undefined : today}
          value={values.expectedReturnAt}
          onChange={(next) => set('expectedReturnAt', next)}
        />

        {!rentalForEdit && (
          <>
            <div className="form-grid">
              <Input
                label={t('Daily rate')}
                icon={Banknote}
                suffix={t('MRU / day')}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder={car?.dailyRate != null ? String(car.dailyRate) : '2500'}
                hint={
                  car?.dailyRate != null
                    ? t('Left empty, the car’s rate is used: {{amount}} / day.', { amount: money(car.dailyRate) })
                    : car
                      ? t('This car has no daily rate: enter one.')
                      : t('Left empty, the car’s own daily rate is used.')
                }
                value={values.dailyRate}
                onChange={(e) => set('dailyRate', e.target.value)}
              />
              <Input
                label={t('Mileage at the start')}
                icon={Gauge}
                suffix={t('km')}
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                placeholder={car?.mileageKm != null ? String(car.mileageKm) : '85000'}
                hint={
                  car?.mileageKm != null
                    ? t('Left empty, the car’s mileage is used: {{km}} km.', { km: num(car.mileageKm) })
                    : car
                      ? t('This car has no mileage: enter it.')
                      : t('Left empty, the car’s own mileage is used.')
                }
                value={values.startMileage}
                onChange={(e) => set('startMileage', e.target.value)}
              />
            </div>

            <Input
              label={t('Fuel at the start')}
              icon={Fuel}
              suffix="%"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              placeholder="100"
              hint={t('Optional. Used to charge missing fuel when the car comes back.')}
              value={values.startFuel}
              onChange={(e) => set('startFuel', e.target.value)}
            />
          </>
        )}

        <div className="field">
          <span className="field__label sf-label">
            <NotebookText size={15} />
            {t('Notes')}
          </span>
          <Textarea
            rows={3}
            placeholder={t('Anything worth remembering about this rental (optional)')}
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
