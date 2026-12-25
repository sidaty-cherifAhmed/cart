// One payment (or refund) as a row: arrow icon, what it was, how it was paid, when and who took it, the amount.
// Used in the sale's payment list and in the cashbook (there `showSale` adds a link to the sale).
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Payment } from '../types/payment'
import { formatDateTime } from '../utils/sale'
import { isMoneyOut, methodInfo, typeLabel } from '../utils/payment'
import './PaymentRow.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

interface Props {
  payment: Payment
  showSale?: boolean
}

export default function PaymentRow({ payment, showSale = false }: Props) {
  const out = isMoneyOut(payment.type)
  const method = methodInfo(payment.method)

  return (
    <li className="pay-row">
      <span className={`pay-row__icon${out ? ' is-out' : ''}`} aria-hidden="true">
        {out ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
      </span>

      <div className="pay-row__main">
        <strong>{typeLabel(payment.type)}</strong>
        <span>
          {method.label}
          {payment.reference && <> · {payment.reference}</>}
        </span>
        {payment.notes && <span className="pay-row__notes">{payment.notes}</span>}
        <small>
          <time dateTime={payment.paidAt}>{formatDateTime(payment.paidAt)}</time>
          <span>{t('by {{name}}', { name: payment.receivedByName })}</span>
          {showSale && payment.saleId !== null && <Link to={`/sales/${payment.saleId}`}>{t('Sale #{{id}}', { id: payment.saleId })}</Link>}
          {showSale && payment.rentalId !== null && <Link to={`/rentals/${payment.rentalId}`}>{t('Rental #{{id}}', { id: payment.rentalId })}</Link>}
        </small>
      </div>

      <p className={`pay-row__amount${out ? ' is-out' : ''}`}>
        <span className="sr-only">{out ? t('Refunded ') : t('Received ')}</span>
        {out ? '−' : '+'}
        {num(payment.amount)} <small>{t('MRU')}</small>
      </p>
    </li>
  )
}
