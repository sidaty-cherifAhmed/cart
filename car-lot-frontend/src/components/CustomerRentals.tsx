// A card on the customer's page: the latest rentals of this customer, with a shortcut to open a new one.
// It uses the backend's /api/rentals?customerId=...
import { ChevronRight, KeyRound, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { searchRentals } from '../api/rentals'
import type { Customer } from '../types/customer'
import type { Rental } from '../types/rental'
import { formatDateOnly } from '../utils/sale'
import RentalStageBadge from './RentalStageBadge'
import './CustomerRentals.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function CustomerRentals({ customer }: { customer: Customer }) {
  // `result` belongs to one customer; for another customer we are loading again. null rentals = it failed.
  const [result, setResult] = useState<{ id: number; rentals: Rental[] | null; count: number } | null>(null)

  useEffect(() => {
    let ignore = false
    searchRentals({ customerId: customer.id, size: 3, sortBy: 'startAt', direction: 'DESC' })
      .then((page) => !ignore && setResult({ id: customer.id, rentals: page.content, count: page.totalElements }))
      .catch(() => !ignore && setResult({ id: customer.id, rentals: null, count: 0 }))
    return () => {
      ignore = true
    }
  }, [customer.id])

  const loading = result?.id !== customer.id
  const rentals = result?.rentals

  return (
    <section className="card cd-card cust-rent">
      <h2 className="card__title">
        <KeyRound size={18} />
        {t('Rentals')}
      </h2>

      {loading ? (
        <div className="skeleton cust-rent__skeleton" aria-busy="true" />
      ) : rentals === null ? (
        <p className="cust-rent__off">{t('The rentals could not be loaded.')}</p>
      ) : rentals && rentals.length > 0 ? (
        <ul className="cust-rent__list">
          {rentals.map((rental) => (
            <li key={rental.id}>
              <Link to={`/rentals/${rental.id}`}>
                <span className="cust-rent__car">
                  <strong>{rental.carName}</strong>
                  <small>
                    {formatDateOnly(rental.startAt)}
                    {rental.totalAmount !== null && <> · {num(rental.totalAmount)} {t('MRU')}</>}
                  </small>
                </span>
                <RentalStageBadge rental={rental} />
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cust-rent__off">{t('No rental yet.')}</p>
      )}

      {!loading && (
        <div className="cust-rent__buttons">
          {/* A blacklisted customer cannot rent: the backend refuses, so there is no button */}
          {!customer.blacklisted && (
            <Link to={`/rentals/new?customerId=${customer.id}`} className="btn btn--sm btn--primary">
              <Plus size={16} />
              {t('New rental')}
            </Link>
          )}
          {result && result.count > 0 && (
            <Link to={`/rentals?customerId=${customer.id}`} className="btn btn--sm">
              All rentals ({result.count})
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
