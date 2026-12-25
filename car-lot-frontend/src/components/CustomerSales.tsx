// A card on the customer's page: the latest sales of this customer, with a shortcut to start a new one.
// It uses the backend's /api/sales?customerId=...
import { ChevronRight, Plus, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { searchSales } from '../api/sales'
import type { Customer } from '../types/customer'
import type { Sale } from '../types/sale'
import { formatDateOnly } from '../utils/sale'
import SaleStatusBadge from './SaleStatusBadge'
import './CustomerSales.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function CustomerSales({ customer }: { customer: Customer }) {
  // `result` belongs to one customer; for another customer we are loading again. null sales = it failed.
  const [result, setResult] = useState<{ id: number; sales: Sale[] | null; count: number } | null>(null)

  useEffect(() => {
    let ignore = false
    searchSales({ customerId: customer.id, size: 3, sortBy: 'reservedAt', direction: 'DESC' })
      .then((page) => !ignore && setResult({ id: customer.id, sales: page.content, count: page.totalElements }))
      .catch(() => !ignore && setResult({ id: customer.id, sales: null, count: 0 }))
    return () => {
      ignore = true
    }
  }, [customer.id])

  const loading = result?.id !== customer.id
  const sales = result?.sales

  return (
    <section className="card cd-card cust-sales">
      <h2 className="card__title">
        <ShoppingBag size={18} />
        {t('Purchases')}
      </h2>

      {loading ? (
        <div className="skeleton cust-sales__skeleton" aria-busy="true" />
      ) : sales === null ? (
        <p className="cust-sales__off">{t('The sales could not be loaded.')}</p>
      ) : sales && sales.length > 0 ? (
        <ul className="cust-sales__list">
          {sales.map((sale) => (
            <li key={sale.id}>
              <Link to={`/sales/${sale.id}`}>
                <span className="cust-sales__car">
                  <strong>{sale.carName}</strong>
                  <small>
                    {num(sale.salePrice)} {t('MRU')} · {formatDateOnly(sale.soldAt ?? sale.reservedAt)}
                  </small>
                </span>
                <SaleStatusBadge status={sale.status} />
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cust-sales__off">{t('No purchase yet.')}</p>
      )}

      {!loading && (
        <div className="cust-sales__buttons">
          {/* A blacklisted customer cannot buy: the backend refuses, so there is no button */}
          {!customer.blacklisted && (
            <Link to={`/sales/new?customerId=${customer.id}`} className="btn btn--sm btn--primary">
              <Plus size={16} />
              {t('New sale')}
            </Link>
          )}
          {result && result.count > 0 && (
            <Link to={`/sales?customerId=${customer.id}`} className="btn btn--sm">
              All sales ({result.count})
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
