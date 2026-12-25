// Details of one customer, opened from the list at /customers/:id.
// Steps 7-10 add the document photos and the buttons (edit, blacklist, delete) on top of this.
import {
  ArrowLeft,
  Ban,
  CalendarCheck,
  FileBadge,
  IdCard,
  NotebookText,
  Phone,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Outlet, useParams } from 'react-router'
import type { CustomerOutlet } from '../types/customer'
import CustomerActions from '../components/CustomerActions'
import CustomerRentals from '../components/CustomerRentals'
import CustomerSales from '../components/CustomerSales'
import DocumentPhoto from '../components/DocumentPhoto'
import { useCustomer } from '../hooks/useCustomer'
import { formatDate } from '../utils/customer'
import { initials } from '../utils/text'
import './CustomerDetailsPage.css'
import { t } from '../i18n'

export default function CustomerDetailsPage() {
  const id = Number(useParams().id) // the :id from the address
  const { customer, loading, error, retry, replace } = useCustomer(id)

  return (
    <main className="page">
      <Link to="/customers" className="crumb">
        <ArrowLeft size={16} />
        {t('All customers')}
      </Link>

      {loading && (
        <div className="cd-grid" aria-busy="true">
          <div className="skeleton cd-skeleton cd-skeleton--head" />
          <div className="skeleton cd-skeleton" />
          <div className="skeleton cd-skeleton" />
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{error}</h2>
          <p>{t('The customer could not be loaded.')}</p>
          <button type="button" className="btn" onClick={retry}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {!loading && customer && (
        <>
          <header className="cd-head">
            <span className={`cd-avatar${customer.blacklisted ? ' is-blacklisted' : ''}`} aria-hidden="true">
              {initials(customer.fullName)}
            </span>
            <div className="cd-head__text">
              <h1>{customer.fullName}</h1>
              <p>{t('Customer since {{date}}', { date: formatDate(customer.createdAt) })}</p>
            </div>
            <div className="cd-actions">
              <CustomerActions customer={customer} onUpdated={replace} />
            </div>
          </header>

          {/* The most important thing to know about a customer comes first */}
          {customer.blacklisted && (
            <section className="cd-banner" role="alert">
              <Ban size={22} />
              <div>
                <strong>{t('This customer is blacklisted')}</strong>
                <p>{customer.blacklistReason}</p>
              </div>
            </section>
          )}

          <div className="cd-grid">
            <section className="card cd-card">
              <h2 className="card__title">{t('Contact and identity')}</h2>
              <dl>
                <Row icon={Phone} name={t('Phone')}>
                  {/* A real link: on a phone, one tap starts the call */}
                  <a href={`tel:${customer.phone.replace(/\s+/g, '')}`}>{customer.phone}</a>
                </Row>
                <Row icon={IdCard} name={t('National ID')}>
                  {customer.nationalId}
                </Row>
                <Row icon={FileBadge} name={t('License number')}>
                  {customer.licenseNumber}
                </Row>
                <Row icon={CalendarCheck} name={t('Added on')}>
                  {formatDate(customer.createdAt)}
                </Row>
              </dl>
            </section>

            <CustomerSales customer={customer} />
            <CustomerRentals customer={customer} />

            <section className="card cd-card">
              <h2 className="card__title">
                <ShieldCheck size={18} />
                {t('Documents')}
              </h2>
              <p className="cd-private">{t('Private. A photo is only loaded when you choose to show it.')}</p>
              <DocumentPhoto customer={customer} type="id" label={t('ID photo')} onUpdated={replace} />
              <DocumentPhoto customer={customer} type="license" label={t('License photo')} onUpdated={replace} />
            </section>

            {customer.notes && (
              <section className="card cd-card cd-notes">
                <h2 className="card__title">
                  <NotebookText size={18} />
                  {t('Notes')}
                </h2>
                <p>{customer.notes}</p>
              </section>
            )}
          </div>

          {/* The edit window (route "edit") opens here, on top of this page */}
          <Outlet context={{ customer, replace } satisfies CustomerOutlet} />
        </>
      )}
    </main>
  )
}

// One row of a details list. A missing value shows a dash instead of "null".
function Row({ icon: Icon, name, children }: { icon: LucideIcon; name: string; children: ReactNode }) {
  return (
    <div>
      <dt>
        <Icon size={17} />
        {name}
      </dt>
      <dd>{children ?? '—'}</dd>
    </div>
  )
}
