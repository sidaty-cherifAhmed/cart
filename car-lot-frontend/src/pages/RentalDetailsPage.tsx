// Details of one rental, opened from the list at /rentals/:id: where the car is, the money, the payments, the facts.
// The edit window (route "edit"), the return window ("return") and the payment window ("payments/new")
// open on top of this page.
import {
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CarFront,
  Fuel,
  Gauge,
  Handshake,
  NotebookText,
  Phone,
  Plus,
  RefreshCw,
  TriangleAlert,
  UserRound,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Outlet, useParams } from 'react-router'
import PaidBar from '../components/PaidBar'
import PaymentRow from '../components/PaymentRow'
import RentalActions from '../components/RentalActions'
import RentalStageBadge from '../components/RentalStageBadge'
import { useRental } from '../hooks/useRental'
import type { RentalOutlet } from '../types/rental'
import { money } from '../utils/expense'
import { countDays, daysText, lateText, rentalStage } from '../utils/rental'
import { formatDateTime } from '../utils/sale'
import './RentalDetailsPage.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function RentalDetailsPage() {
  const id = Number(useParams().id) // the :id from the address
  const [version, setVersion] = useState(0) // bump it to ask again after something was saved
  const { rental, payments, loading, error, retry } = useRental(id, version)
  const reload = () => setVersion((n) => n + 1)

  return (
    <main className="page">
      <Link to="/rentals" className="crumb">
        <ArrowLeft size={16} />
        {t('All rentals')}
      </Link>

      {loading && (
        <div aria-busy="true">
          <div className="skeleton rd-skeleton rd-skeleton--head" />
          <div className="skeleton rd-skeleton rd-skeleton--money" />
          <div className="rd-grid">
            <div className="skeleton rd-skeleton" />
            <div className="skeleton rd-skeleton" />
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{error}</h2>
          <p>{t('The rental could not be loaded.')}</p>
          <button type="button" className="btn" onClick={retry}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {!loading && rental && <Loaded rental={rental} payments={payments} reload={reload} />}
    </main>
  )
}

// Everything under the crumb, once the rental is here
function Loaded({ rental, payments, reload }: { rental: NonNullable<ReturnType<typeof useRental>['rental']>; payments: ReturnType<typeof useRental>['payments']; reload: () => void }) {
  const [now] = useState(() => new Date()) // read once when the page appears
  const stage = rentalStage(rental, now)
  const returned = rental.totalAmount !== null
  const remaining = rental.remainingAmount ?? 0
  const start = new Date(rental.startAt)
  const carIsOut = stage === 'out' || stage === 'overdue'

  // While the car is out: the days so far and what that costs now (a preview, the server counts at the return)
  const daysSoFar = countDays(start, now)
  const costSoFar = daysSoFar * rental.dailyRate
  const daysCharged = rental.actualReturnAt ? countDays(start, new Date(rental.actualReturnAt)) : null

  const canPay = returned && stage !== 'closed' && stage !== 'cancelled' && remaining > 0

  return (
    <>
      <header className="rd-head">
        <div>
          <RentalStageBadge rental={rental} />
          <h1>
            <small>{t('Rental #{{id}}', { id: rental.id })}</small>
            {rental.carName}
          </h1>
          <p>
            {t('to')} <Link to={`/customers/${rental.customerId}`}>{rental.customerName}</Link>
          </p>
        </div>
        <RentalActions rental={rental} onChanged={reload} />
      </header>

      {/* The top block: while the car is out, when it should be back; afterwards, the money */}
      <section className={`rd-top${stage === 'cancelled' ? ' is-cancelled' : ''}`} aria-label={t('Summary')}>
        {returned ? (
          <>
            <div className="rd-top__main">
              <div>
                <p className="rd-top__label">{remaining > 0 ? t('Left to pay') : t('Payment')}</p>
                <p className="rd-top__value">
                  {remaining > 0 ? (
                    <>
                      {num(remaining)} <span>{t('MRU')}</span>
                    </>
                  ) : (
                    t('Fully paid')
                  )}
                </p>
              </div>
            </div>
            <PaidBar sale={{ paidAmount: rental.paidAmount, salePrice: rental.totalAmount ?? 0 }} tone="dark" />
            <dl className="rd-top__stats">
              <div>
                <dt>{t('Total')}</dt>
                <dd>{money(rental.totalAmount ?? 0)}</dd>
              </div>
              <div>
                <dt>{t('Paid so far')}</dt>
                <dd>{money(rental.paidAmount)}</dd>
              </div>
              <div>
                <dt>{t('Days')}</dt>
                <dd>{daysCharged !== null ? daysText(daysCharged) : '—'}</dd>
              </div>
            </dl>
          </>
        ) : stage === 'cancelled' ? (
          <div className="rd-top__main">
            <div>
              <p className="rd-top__label">{t('Rental')}</p>
              <p className="rd-top__value">{t('Cancelled')}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="rd-top__main">
              <div>
                <p className="rd-top__label">{stage === 'overdue' ? t('Should have come back') : t('Should come back')}</p>
                <p className="rd-top__value rd-top__value--date">{formatDateTime(rental.expectedReturnAt)}</p>
              </div>
              {stage === 'overdue' && <p className="rd-top__late">{lateText(rental.expectedReturnAt)}</p>}
            </div>
            <dl className="rd-top__stats">
              <div>
                <dt>{t('Daily rate')}</dt>
                <dd>{money(rental.dailyRate)}</dd>
              </div>
              <div>
                <dt>{t('Days so far')}</dt>
                <dd>{daysText(daysSoFar)}</dd>
              </div>
              <div>
                <dt>{t('Cost so far')}</dt>
                <dd>{money(costSoFar)}</dd>
              </div>
            </dl>
          </>
        )}
      </section>

      <div className="rd-grid">
        <section className="card rd-payments">
          <div className="rd-payments__head">
            <h2 className="card__title">
              <Wallet size={18} />
              {t('Payments')}
            </h2>
            {canPay && (
              <Link to={`/rentals/${rental.id}/payments/new`} className="btn btn--sm btn--primary">
                <Plus size={16} />
                {t('Add payment')}
              </Link>
            )}
          </div>

          {payments.length === 0 ? (
            <p className="rd-payments__none">
              {!returned
                ? stage === 'cancelled'
                  ? t('No payment was recorded.')
                  : t('The customer pays after the car comes back, for the days he really used.')
                : t('No payment yet. Record it when the customer pays.')}
            </p>
          ) : (
            <ul className="rd-payments__list">
              {payments.map((payment) => (
                <PaymentRow key={payment.id} payment={payment} />
              ))}
            </ul>
          )}
        </section>

        <section className="card rd-info">
          <h2 className="card__title">{t('Details')}</h2>
          <dl>
            <Row icon={CarFront} name={t('Car')}>
              <Link to={`/cars/${rental.carId}`}>
                {rental.carName}
                {rental.carPlateNumber && <small>{rental.carPlateNumber}</small>}
              </Link>
            </Row>
            <Row icon={UserRound} name={t('Customer')}>
              <Link to={`/customers/${rental.customerId}`}>{rental.customerName}</Link>
            </Row>
            <Row icon={Phone} name={t('Phone')}>
              {/* A real link: on a phone, one tap starts the call */}
              <a href={`tel:${rental.customerPhone.replace(/\s+/g, '')}`}>{rental.customerPhone}</a>
            </Row>
            <Row icon={Handshake} name={t('Opened by')}>
              {rental.openedByName}
            </Row>
            <Row icon={CalendarClock} name={t('Started')}>
              {formatDateTime(rental.startAt)}
            </Row>
            <Row icon={CalendarClock} name={t('Expected back')}>
              {formatDateTime(rental.expectedReturnAt)}
            </Row>
            <Row icon={CalendarCheck} name={t('Came back')}>
              {rental.actualReturnAt && formatDateTime(rental.actualReturnAt)}
            </Row>
            <Row icon={Gauge} name={t('Mileage')}>
              {rental.endMileageKm !== null
                ? t('{{from}} → {{to}} km', { from: num(rental.startMileageKm), to: num(rental.endMileageKm) })
                : t('{{km}} km at the start', { km: num(rental.startMileageKm) })}
            </Row>
            <Row icon={Fuel} name={t('Fuel')}>
              {rental.startFuelPercent !== null || rental.endFuelPercent !== null
                ? `${rental.startFuelPercent ?? '?'}% → ${rental.endFuelPercent !== null ? `${rental.endFuelPercent}%` : carIsOut ? t('out now') : '?'}`
                : null}
            </Row>
            {rental.closedByName && (
              <Row icon={Handshake} name={t('Closed by')}>
                {rental.closedByName}
              </Row>
            )}
          </dl>

          {/* How the total was made, once it exists */}
          {returned && daysCharged !== null && (
            <div className="rd-sum">
              <h3>{t('How the total was made')}</h3>
              <dl>
                <div>
                  <dt>
                    {daysText(daysCharged)} × {money(rental.dailyRate)}
                  </dt>
                  <dd>{money(daysCharged * rental.dailyRate)}</dd>
                </div>
                <div>
                  <dt>{t('Damage')}</dt>
                  <dd>{money(rental.damageAmount ?? 0)}</dd>
                </div>
                <div>
                  <dt>{t('Missing fuel')}</dt>
                  <dd>{money(rental.fuelCharge ?? 0)}</dd>
                </div>
                <div className="rd-sum__total">
                  <dt>{t('Total')}</dt>
                  <dd>{money(rental.totalAmount ?? 0)}</dd>
                </div>
              </dl>
            </div>
          )}

          {rental.damageNotes && (
            <div className="rd-notes">
              <h3>
                <Wrench size={16} />
                {t('What was found')}
              </h3>
              <p>{rental.damageNotes}</p>
            </div>
          )}

          {rental.notes && (
            <div className="rd-notes">
              <h3>
                <NotebookText size={16} />
                {t('Notes')}
              </h3>
              <p>{rental.notes}</p>
            </div>
          )}
        </section>
      </div>

      {/* The edit, return and payment windows (routes "edit", "return" and "payments/new") open here, on top of this page */}
      <Outlet context={{ rental, reload } satisfies RentalOutlet} />
    </>
  )
}

// One row of the details list. A missing value shows a dash instead of "null".
function Row({ icon: Icon, name, children }: { icon: LucideIcon; name: string; children?: ReactNode }) {
  return (
    <div>
      <dt>
        <Icon size={17} />
        {name}
      </dt>
      <dd>{children || '—'}</dd>
    </div>
  )
}
