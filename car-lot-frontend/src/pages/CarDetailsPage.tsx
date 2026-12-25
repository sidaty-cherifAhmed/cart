// Details of one car, opened from the list at /cars/:id.
import {
  ArrowLeft,
  Barcode,
  Calendar,
  CalendarCheck,
  Cog,
  Fuel,
  Gauge,
  Hash,
  NotebookText,
  Palette,
  RefreshCw,
  Tag,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { Link, Outlet, useParams } from 'react-router'
import type { CarOutlet } from '../types/car'
import CarActions from '../components/CarActions'
import CarExpenses from '../components/CarExpenses'
import CarRental from '../components/CarRental'
import CarSale from '../components/CarSale'
import PhotoGallery from '../components/PhotoGallery'
import StatusBadge from '../components/StatusBadge'
import { useCar } from '../hooks/useCar'
import { kmText, label, priceParts } from '../utils/car'
import './CarDetailsPage.css'
import { dateText } from '../i18n/format'
import { t } from '../i18n'

// Turns "2026-11-23" into "23 Nov 2026"
function formatDate(date: string): string {
  return dateText(new Date(date), { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function CarDetailsPage() {
  const id = Number(useParams().id) // the :id from the address
  const { car, loading, error, retry, replace } = useCar(id)

  return (
    <main className="page">
      <Link to="/cars" className="crumb">
        <ArrowLeft size={16} />
        {t('All cars')}
      </Link>

      {loading && (
        <div className="d-layout" aria-busy="true">
          <div className="skeleton d-skeleton" />
          <div className="skeleton d-skeleton d-skeleton--side" />
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{error}</h2>
          <p>{t('The car could not be loaded.')}</p>
          <button type="button" className="btn" onClick={retry}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {!loading && car && (
        <>
          <header className="d-head">
            <div>
              <StatusBadge status={car.status} />
              <h1>
                <small>{car.brand}</small>
                {car.model}
              </h1>
            </div>
            <CarActions car={car} onUpdated={replace} />
          </header>

          <div className="d-layout">
            <PhotoGallery photos={car.photos} alt={`${car.brand} ${car.model}`} />

            <aside className="d-side">
              {/* Price */}
              <section className="card d-price">
                {priceParts(car).map((price, index) => (
                  <div key={index}>
                    <p className="d-price__label">
                      {car.purpose === 'BOTH' ? (index === 0 ? t('Sale price') : t('Rental rate')) : car.purpose === 'RENT' ? t('Rental rate') : t('Asking price')}
                    </p>
                    <p className="d-price__value">
                      {price.value} <span>{price.unit}</span>
                    </p>
                  </div>
                ))}
              </section>

              {/* Reserved or sold? (not shown for a car that is for rent only) */}
              <CarSale car={car} />
              <CarRental car={car} />

              {/* Specifications */}
              <section className="card d-specs">
                <h2 className="card__title">{t('Specifications')}</h2>
                <dl>
                  <Spec icon={Calendar} name={t('Year')} value={car.year} />
                  <Spec icon={Gauge} name={t('Mileage')} value={kmText(car)} />
                  <Spec icon={Palette} name={t('Color')} value={car.color} />
                  <Spec icon={Fuel} name={t('Fuel')} value={car.fuelType && label(car.fuelType)} />
                  <Spec icon={Cog} name={t('Transmission')} value={car.transmission && label(car.transmission)} />
                  <Spec icon={Hash} name={t('Plate number')} value={car.plateNumber} />
                  <Spec icon={Barcode} name={t('VIN')} value={car.vin} />
                  <Spec icon={Tag} name={t('Offered for')} value={label(car.purpose)} />
                  <Spec icon={CalendarCheck} name={t('Arrived')} value={car.arrivedAt && formatDate(car.arrivedAt)} />
                </dl>
              </section>

              <CarExpenses carId={car.id} />

              {car.notes && (
                <section className="card d-notes">
                  <h2 className="card__title">
                    <NotebookText size={18} />
                    {t('Notes')}
                  </h2>
                  <p>{car.notes}</p>
                </section>
              )}
            </aside>
          </div>

          {/* The edit window (route "edit") opens here, on top of this page */}
          <Outlet context={{ car, replace } satisfies CarOutlet} />
        </>
      )}
    </main>
  )
}

// One row of the specs list. A missing value shows a dash instead of "null".
function Spec({ icon: Icon, name, value }: { icon: LucideIcon; name: string; value: string | number | null | undefined }) {
  return (
    <div>
      <dt>
        <Icon size={17} />
        {name}
      </dt>
      <dd>{value ?? '—'}</dd>
    </div>
  )
}
