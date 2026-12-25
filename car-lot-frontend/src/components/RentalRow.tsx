// One rental as a row in the list. The whole row is a link to the rental's page (so it holds no other links).
// On a phone it stacks; from 900px it becomes a table row (the page draws the column titles).
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Rental } from '../types/rental'
import { lateText, rentalStage } from '../utils/rental'
import { formatDateOnly, formatDateTime } from '../utils/sale'
import RentalStageBadge from './RentalStageBadge'
import './RentalRow.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function RentalRow({ rental }: { rental: Rental }) {
  const stage = rentalStage(rental)

  // The money column: nothing yet while the car is out; then the total, with what is left
  const money =
    rental.totalAmount === null ? (
      <p className="rent-row__money is-wait">
        <b>{stage === 'cancelled' ? '—' : <>{num(rental.dailyRate)} <small>{t('MRU / day')}</small></>}</b>
      </p>
    ) : (
      <p className="rent-row__money">
        <b>
          {num(rental.totalAmount)} <small>{t('MRU')}</small>
        </b>
        <span>{(rental.remainingAmount ?? 0) > 0 ? t('{{amount}} left to pay', { amount: num(rental.remainingAmount ?? 0) }) : t('Fully paid')}</span>
      </p>
    )

  return (
    <li className="rent-row">
      <Link to={`/rentals/${rental.id}`} className="rent-row__link" aria-label={t('Open the rental of {{car}} to {{customer}}', { car: rental.carName, customer: rental.customerName })}>
        <div className="rent-row__car">
          <strong>{rental.carName}</strong>
          <span>{rental.carPlateNumber ?? t('No plate number')}</span>
        </div>

        <div className="rent-row__who">
          <strong>{rental.customerName}</strong>
          <span>{rental.customerPhone}</span>
        </div>

        <div className="rent-row__state">
          <RentalStageBadge rental={rental} />
          {stage !== 'cancelled' && (
            <span className={stage === 'overdue' ? 'is-late' : ''}>
              {stage === 'overdue'
                ? lateText(rental.expectedReturnAt)
                : rental.actualReturnAt
                  ? t('Back {{date}}', { date: formatDateOnly(rental.actualReturnAt) })
                  : t('Due {{date}}', { date: formatDateTime(rental.expectedReturnAt) })}
            </span>
          )}
        </div>

        <p className="rent-row__start">
          <time dateTime={rental.startAt}>{formatDateOnly(rental.startAt)}</time>
        </p>

        {money}

        <ChevronRight size={18} className="rent-row__go" aria-hidden="true" />
      </Link>
    </li>
  )
}
