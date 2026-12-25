// Details of one sale, opened from the list at /sales/:id: how much is paid, the payments, who and what.
// The edit window (route "edit") and the payment window (route "payments/new") open on top of this page.
import {
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CarFront,
  Handshake,
  NotebookText,
  Phone,
  Plus,
  RefreshCw,
  Tag,
  TriangleAlert,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Outlet, useParams } from 'react-router'
import PaidBar from '../components/PaidBar'
import PaymentRow from '../components/PaymentRow'
import SaleActions from '../components/SaleActions'
import SaleStatusBadge from '../components/SaleStatusBadge'
import { useSale } from '../hooks/useSale'
import type { SaleOutlet } from '../types/sale'
import { formatDay, money, todayIso } from '../utils/expense'
import { formatDateOnly, termsLabel } from '../utils/sale'
import './SaleDetailsPage.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function SaleDetailsPage() {
  const id = Number(useParams().id) // the :id from the address
  const [version, setVersion] = useState(0) // bump it to ask again after something was saved
  const { sale, payments, loading, error, retry } = useSale(id, version)
  const reload = () => setVersion((n) => n + 1)

  return (
    <main className="page">
      <Link to="/sales" className="crumb">
        <ArrowLeft size={16} />
        {t('All sales')}
      </Link>

      {loading && (
        <div aria-busy="true">
          <div className="skeleton sd-skeleton sd-skeleton--head" />
          <div className="skeleton sd-skeleton sd-skeleton--money" />
          <div className="sd-grid">
            <div className="skeleton sd-skeleton" />
            <div className="skeleton sd-skeleton" />
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{error}</h2>
          <p>{t('The sale could not be loaded.')}</p>
          <button type="button" className="btn" onClick={retry}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {!loading && sale && (
        <>
          <header className="sd-head">
            <div>
              <SaleStatusBadge status={sale.status} />
              <h1>
                <small>{t('Sale #{{id}}', { id: sale.id })}</small>
                {sale.carName}
              </h1>
              <p>
                {t('to')} <Link to={`/customers/${sale.customerId}`}>{sale.customerName}</Link>
              </p>
            </div>
            <SaleActions sale={sale} onChanged={reload} />
          </header>

          {/* The money: what is left, and how it adds up */}
          <section className={`sd-money${sale.status === 'CANCELLED' ? ' is-cancelled' : ''}`} aria-label={t('Money')}>
            <div className="sd-money__top">
              <div>
                <p className="sd-money__label">{sale.remainingAmount > 0 ? t('Left to pay') : t('Payment')}</p>
                <p className="sd-money__value">
                  {sale.remainingAmount > 0 ? (
                    <>
                      {num(sale.remainingAmount)} <span>{t('MRU')}</span>
                    </>
                  ) : (
                    t('Fully paid')
                  )}
                </p>
              </div>
              {sale.status !== 'CANCELLED' && sale.balanceDueDate && sale.remainingAmount > 0 && (
                <p className={`sd-money__due${sale.balanceDueDate < todayIso() ? ' is-late' : ''}`}>
                  {sale.balanceDueDate < todayIso() ? t('Overdue since ') : t('Due ')}
                  {formatDay(sale.balanceDueDate)}
                </p>
              )}
            </div>

            <PaidBar sale={sale} tone="dark" faded={sale.status === 'CANCELLED'} />

            <dl className="sd-money__stats">
              <div>
                <dt>{t('Sale price')}</dt>
                <dd>{money(sale.salePrice)}</dd>
              </div>
              <div>
                <dt>{t('Paid so far')}</dt>
                <dd>{money(sale.paidAmount)}</dd>
              </div>
              <div>
                <dt>{t('Terms')}</dt>
                <dd>{termsLabel(sale.paymentTerms)}</dd>
              </div>
            </dl>
          </section>

          <div className="sd-grid">
            <section className="card sd-payments">
              <div className="sd-payments__head">
                <h2 className="card__title">
                  <Wallet size={18} />
                  {t('Payments')}
                </h2>
                {/* Nothing to record on a cancelled sale that has no money in it (only a refund is allowed there) */}
                {!(sale.status === 'CANCELLED' && sale.paidAmount === 0) && (
                  <Link to={`/sales/${sale.id}/payments/new`} className="btn btn--sm btn--primary">
                    <Plus size={16} />
                    {sale.status === 'CANCELLED' ? t('Record refund') : t('Add payment')}
                  </Link>
                )}
              </div>

              {payments.length === 0 ? (
                <p className="sd-payments__none">
                  {sale.status === 'RESERVED' ? t('No payment yet. Record the deposit when the customer pays it.') : t('No payment was recorded.')}
                </p>
              ) : (
                <ul className="sd-payments__list">
                  {payments.map((payment) => (
                    <PaymentRow key={payment.id} payment={payment} />
                  ))}
                </ul>
              )}
            </section>

            <section className="card sd-info">
              <h2 className="card__title">{t('Details')}</h2>
              <dl>
                <Row icon={CarFront} name={t('Car')}>
                  <Link to={`/cars/${sale.carId}`}>
                    {sale.carName}
                    {sale.carPlateNumber && <small>{sale.carPlateNumber}</small>}
                  </Link>
                </Row>
                <Row icon={UserRound} name={t('Customer')}>
                  <Link to={`/customers/${sale.customerId}`}>{sale.customerName}</Link>
                </Row>
                <Row icon={Phone} name={t('Phone')}>
                  {/* A real link: on a phone, one tap starts the call */}
                  <a href={`tel:${sale.customerPhone.replace(/\s+/g, '')}`}>{sale.customerPhone}</a>
                </Row>
                <Row icon={Handshake} name={t('Seller')}>
                  {sale.sellerName}
                </Row>
                <Row icon={Tag} name={t('Reserved on')}>
                  {formatDateOnly(sale.reservedAt)}
                </Row>
                <Row icon={CalendarCheck} name={t('Sold on')}>
                  {sale.soldAt && formatDateOnly(sale.soldAt)}
                </Row>
                {sale.paymentTerms === 'INSTALLMENT' && (
                  <Row icon={CalendarClock} name={t('Balance due')}>
                    {sale.balanceDueDate && formatDay(sale.balanceDueDate)}
                  </Row>
                )}
              </dl>

              {sale.notes && (
                <div className="sd-notes">
                  <h3>
                    <NotebookText size={16} />
                    {t('Notes')}
                  </h3>
                  <p>{sale.notes}</p>
                </div>
              )}
            </section>
          </div>

          {/* The edit window and the payment window (routes "edit" and "payments/new") open here, on top of this page */}
          <Outlet context={{ sale, reload } satisfies SaleOutlet} />
        </>
      )}
    </main>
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
