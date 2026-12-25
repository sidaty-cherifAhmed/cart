// One sale as a row in the list. The whole row is a link to the sale's page (so it holds no other links).
// On a phone it stacks; from 900px it becomes a table row (the page draws the column titles).
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Sale } from '../types/sale'
import { formatDateOnly, termsLabel } from '../utils/sale'
import PaidBar from './PaidBar'
import SaleStatusBadge from './SaleStatusBadge'
import './SaleRow.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function SaleRow({ sale }: { sale: Sale }) {
  const cancelled = sale.status === 'CANCELLED'
  const paidText =
    sale.paidAmount === 0 ? t('Nothing paid yet') : sale.remainingAmount === 0 ? t('Fully paid') : t('{{amount}} paid', { amount: num(sale.paidAmount) })

  return (
    <li className="sale-row">
      <Link to={`/sales/${sale.id}`} className="sale-row__link" aria-label={t('Open the sale of {{car}} to {{customer}}', { car: sale.carName, customer: sale.customerName })}>
        <div className="sale-row__car">
          <strong>{sale.carName}</strong>
          <span>{sale.carPlateNumber ?? t('No plate number')}</span>
        </div>

        <div className="sale-row__who">
          <strong>{sale.customerName}</strong>
          <span>{sale.customerPhone}</span>
        </div>

        <div className="sale-row__state">
          <SaleStatusBadge status={sale.status} />
          <span>
            {sale.soldAt ? t('Sold ') : t('Reserved ')}
            {formatDateOnly(sale.soldAt ?? sale.reservedAt)}
            <span className="sale-row__terms"> · {termsLabel(sale.paymentTerms)}</span>
          </span>
        </div>

        <div className="sale-row__paid">
          <PaidBar sale={sale} faded={cancelled} />
          <span>{paidText}</span>
        </div>

        <p className="sale-row__price">
          {num(sale.salePrice)} <small>{t('MRU')}</small>
        </p>

        <ChevronRight size={18} className="sale-row__go" aria-hidden="true" />
      </Link>
    </li>
  )
}
