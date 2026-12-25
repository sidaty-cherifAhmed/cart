// The form for a car's details, split into cards (Vehicle, Specifications, Pricing, Notes).
// It doesn't know if it is adding or editing: the page gives it the starting values and what to do on submit.
import {
  Banknote,
  Barcode,
  Calendar,
  CarFront,
  Cog,
  Fuel,
  Gauge,
  Hash,
  NotebookText,
  Palette,
  Save,
  Tag,
  TriangleAlert,
  Wallet,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import DatePicker from '../ui/DatePicker'
import Input, { Textarea } from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import { EMPTY_CAR_FORM, type CarFormValues } from '../utils/carForm'
import './CarForm.css'
import { t } from '../i18n'

interface Props {
  initial?: CarFormValues
  submitLabel: string
  cancelTo: string // where the Cancel button goes
  topSlot?: ReactNode // extra content shown above the first card (the Add page puts the photos here)
  savingLabel?: string // text of the button while saving, e.g. "Uploading photo 2 of 3…"
  onSubmit: (values: CarFormValues) => Promise<void>
}

const FUELS = [
  { value: '', label: 'Not specified' },
  { value: 'PETROL', label: t('Petrol') },
  { value: 'DIESEL', label: t('Diesel') },
  { value: 'HYBRID', label: t('Hybrid') },
  { value: 'ELECTRIC', label: t('Electric') },
] as const

const TRANSMISSIONS = [
  { value: '', label: 'Not specified' },
  { value: 'MANUAL', label: t('Manual') },
  { value: 'AUTOMATIC', label: t('Automatic') },
] as const

export default function CarForm({ initial = EMPTY_CAR_FORM, submitLabel, cancelTo, topSlot, savingLabel, onSubmit }: Props) {
  const [values, setValues] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Updates one field: set('brand', 'Toyota')
  function set<K extends keyof CarFormValues>(field: K, value: CarFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  // Shortcut for plain text inputs: <Input {...text('brand')} />
  function text(field: keyof CarFormValues) {
    return {
      value: values[field],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(field, e.target.value as never),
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
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {topSlot}

      <section className="card form-card">
        <h2 className="card__title">
          <CarFront size={18} />
          {t('Vehicle')}
        </h2>
        <div className="form-grid">
          <Input label={t('Brand *')} icon={Tag} placeholder="Toyota" maxLength={50} required {...text('brand')} />
          <Input label={t('Model *')} icon={CarFront} placeholder="Corolla" maxLength={50} required {...text('model')} />
          <Input label={t('Year')} icon={Calendar} type="number" inputMode="numeric" min={1950} max={2100} placeholder="2019" {...text('year')} />
          <Input label={t('Color')} icon={Palette} placeholder="White" maxLength={30} {...text('color')} />
          <Input label={t('Plate number')} icon={Hash} maxLength={20} {...text('plateNumber')} />
          <Input label={t('VIN')} icon={Barcode} maxLength={30} {...text('vin')} />
        </div>
      </section>

      <section className="card form-card">
        <h2 className="card__title">
          <Cog size={18} />
          {t('Specifications')}
        </h2>
        <div className="form-grid">
          <Select
            label={t('Fuel')}
            icon={Fuel}
            value={values.fuelType}
            options={[...FUELS]}
            onChange={(fuelType) => set('fuelType', fuelType)}
          />
          <Select
            label={t('Transmission')}
            icon={Cog}
            value={values.transmission}
            options={[...TRANSMISSIONS]}
            onChange={(transmission) => set('transmission', transmission)}
          />
          <Input label={t('Mileage')} icon={Gauge} suffix={t('km')} type="number" inputMode="numeric" min={0} placeholder="85000" {...text('mileageKm')} />
          <DatePicker label={t('Arrived on')} value={values.arrivedAt} onChange={(arrivedAt) => set('arrivedAt', arrivedAt)} />
        </div>
      </section>

      <section className="card form-card">
        <h2 className="card__title">
          <Banknote size={18} />
          {t('Pricing')}
        </h2>

        <div className="field">
          <span className="field__label">{t('This car is offered for *')}</span>
          <Segmented
            ariaLabel={t('Purpose')}
            value={values.purpose}
            onChange={(purpose) => set('purpose', purpose)}
            options={[
              { value: 'SALE', label: t('Sale') },
              { value: 'RENT', label: t('Rent') },
              { value: 'BOTH', label: t('Both') },
            ]}
          />
        </div>

        <div className="form-grid">
          {values.purpose !== 'RENT' && (
            <Input label={t('Asking price')} icon={Banknote} suffix={t('MRU')} type="number" inputMode="numeric" min={0} placeholder="450000" {...text('askingPrice')} />
          )}
          {values.purpose !== 'SALE' && (
            <Input label={t('Daily rate')} icon={Banknote} suffix={t('MRU')} type="number" inputMode="numeric" min={0} placeholder="2500" {...text('dailyRate')} />
          )}
          <Input label={t('Purchase price')} icon={Wallet} suffix={t('MRU')} type="number" inputMode="numeric" min={0} {...text('purchasePrice')} />
        </div>
      </section>

      <section className="card form-card">
        <h2 className="card__title">
          <NotebookText size={18} />
          {t('Notes')}
        </h2>
        <Textarea
          rows={4}
          placeholder={t('Anything worth remembering about this car')}
          value={values.notes}
          onChange={(e) => set('notes', e.target.value)}
        />
      </section>

      {error && (
        <p className="alert" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}

      {/* Stays at the bottom of the screen while you scroll the long form */}
      <div className="form-bar">
        <Link to={cancelTo} className="btn">
          {t('Cancel')}
        </Link>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          <Save size={18} />
          {saving ? (savingLabel ?? t('Saving…')) : submitLabel}
        </button>
      </div>
    </form>
  )
}
