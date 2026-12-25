// A small card on the car's page: is this car rented now, by whom and until when. For a car that can be rented it
// also has the shortcut to open a rental. It uses the backend's /api/rentals?carId=...
import { ArrowRight, KeyRound, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { searchRentals } from '../api/rentals'
import type { Car } from '../types/car'
import type { Rental } from '../types/rental'
import { lateText, rentalStage } from '../utils/rental'
import { formatDateOnly, formatDateTime } from '../utils/sale'
import RentalStageBadge from './RentalStageBadge'
import './CarRental.css'
import { t } from '../i18n'

export default function CarRental({ car }: { car: Car }) {
  // `result` belongs to one car and one status of that car (a car that was just rented asks again).
  // null rentals = it failed (the card stays quiet).
  const key = `${car.id}:${car.status}`
  const [result, setResult] = useState<{ key: string; rentals: Rental[] | null; count: number } | null>(null)

  useEffect(() => {
    let ignore = false
    searchRentals({ carId: car.id, size: 10, sortBy: 'startAt', direction: 'DESC' })
      .then((page) => !ignore && setResult({ key, rentals: page.content, count: page.totalElements }))
      .catch(() => !ignore && setResult({ key, rentals: null, count: 0 }))
    return () => {
      ignore = true
    }
  }, [car.id, key])

  // A car that is for sale only is never rented: nothing to show
  if (car.purpose === 'SALE') return null

  const loading = result?.key !== key
  const rentals = result?.rentals
  // The rental that matters now: the one that is still open (a closed or cancelled one is history)
  const current = rentals?.find((r) => r.status === 'ACTIVE')
  const canStart = car.status === 'AVAILABLE'
  const stage = current ? rentalStage(current) : null

  return (
    <section className="card car-rent">
      <h2 className="card__title">
        <KeyRound size={18} />
        {t('Rental')}
      </h2>

      {loading ? (
        <div className="skeleton car-rent__skeleton" aria-busy="true" />
      ) : rentals === null ? (
        <p className="car-rent__off">{t('The rental could not be loaded.')}</p>
      ) : current ? (
        <div className="car-rent__current">
          <RentalStageBadge rental={current} />
          <p className="car-rent__who">
            {t('Rented to')} <Link to={`/customers/${current.customerId}`}>{current.customerName}</Link>
            <small>{t('since {{date}}', { date: formatDateOnly(current.startAt) })}</small>
          </p>
          <p className={`car-rent__due${stage === 'overdue' ? ' is-late' : ''}`}>
            {current.actualReturnAt
              ? t('Came back {{date}}', { date: formatDateTime(current.actualReturnAt) })
              : stage === 'overdue'
                ? t('Should have come back {{date}} · {{late}}', { date: formatDateTime(current.expectedReturnAt), late: lateText(current.expectedReturnAt) })
                : t('Should come back {{date}}', { date: formatDateTime(current.expectedReturnAt) })}
          </p>
        </div>
      ) : (
        <p className="car-rent__off">{t('Not rented now.')}</p>
      )}

      {!loading && (
        <div className="car-rent__buttons">
          {current && (
            <Link to={`/rentals/${current.id}`} className="btn btn--sm btn--primary">
              {t('Open the rental')}
              <ArrowRight size={16} />
            </Link>
          )}
          {!current && canStart && (
            <Link to={`/rentals/new?carId=${car.id}`} className="btn btn--sm btn--primary">
              <Plus size={16} />
              {t('Rent to a customer')}
            </Link>
          )}
          {result && result.count > 0 && (
            <Link to={`/rentals?carId=${car.id}`} className="btn btn--sm">
              All rentals ({result.count})
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
