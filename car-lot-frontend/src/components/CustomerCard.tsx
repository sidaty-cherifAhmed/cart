// One customer as a card: initials avatar, name, phone, documents on file, and a warning if blacklisted.
// Clicking opens the customer's page.
import { Ban, Check, FileBadge, IdCard, Phone } from 'lucide-react'
import { Link } from 'react-router'
import type { Customer } from '../types/customer'
import { formatDate } from '../utils/customer'
import { initials } from '../utils/text'
import './CustomerCard.css'
import { t } from '../i18n'

export default function CustomerCard({ customer }: { customer: Customer }) {
  return (
    <Link
      to={`/customers/${customer.id}`}
      className={`customer-card${customer.blacklisted ? ' is-blacklisted' : ''}`}
    >
      <div className="customer-card__top">
        <span className="customer-card__avatar" aria-hidden="true">
          {initials(customer.fullName)}
        </span>

        <div className="customer-card__who">
          <h3>{customer.fullName}</h3>
          <p>
            <Phone size={14} />
            {customer.phone}
          </p>
        </div>

        {customer.blacklisted && (
          <span className="customer-card__flag">
            <Ban size={13} />
            {t('Blacklisted')}
          </span>
        )}
      </div>

      {/* Why the customer is blacklisted, so nobody has to open the page to find out */}
      {customer.blacklisted && customer.blacklistReason && (
        <p className="customer-card__reason">{customer.blacklistReason}</p>
      )}

      {(customer.nationalId || customer.licenseNumber) && (
        <dl className="customer-card__facts">
          {customer.nationalId && (
            <div>
              <dt>
                <IdCard size={14} />
                {t('National ID')}
              </dt>
              <dd>{customer.nationalId}</dd>
            </div>
          )}
          {customer.licenseNumber && (
            <div>
              <dt>
                <FileBadge size={14} />
                {t('License')}
              </dt>
              <dd>{customer.licenseNumber}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="customer-card__foot">
        {/* Which documents are on file (the images themselves are private and only shown on the customer's page) */}
        <ul className="customer-card__docs" aria-label={t('Documents on file')}>
          <li className={customer.hasIdPhoto ? 'is-on' : ''}>
            {customer.hasIdPhoto && <Check size={12} />}
            {t('ID photo')}
          </li>
          <li className={customer.hasLicensePhoto ? 'is-on' : ''}>
            {customer.hasLicensePhoto && <Check size={12} />}
            {t('License photo')}
          </li>
        </ul>
        <span className="customer-card__date">{t('Added {{date}}', { date: formatDate(customer.createdAt) })}</span>
      </div>
    </Link>
  )
}
