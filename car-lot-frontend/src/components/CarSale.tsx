// A small card on the car's page: is this car reserved or sold, and to whom. For a car that can be sold it also
// has the shortcut to start a sale. It uses the backend's /api/sales?carId=...
import { ArrowRight, Plus, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { searchSales } from '../api/sales'
import type { Car } from '../types/car'
import type { Sale } from '../types/sale'
import { formatDateOnly } from '../utils/sale'
import PaidBar from './PaidBar'
import SaleStatusBadge from './SaleStatusBadge'
import './CarSale.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function CarSale({ car }: { car: Car }) {
  // `result` belongs to one car and one status of that car (a car that was just reserved asks again).
  // null sales = it failed (the card stays quiet).
  const key = `${car.id}:${car.status}`
  const [result, setResult] = useState<{ key: string; sales: Sale[] | null; count: number } | null>(null)

  useEffect(() => {
    let ignore = false
    searchSales({ carId: car.id, size: 10, sortBy: 'reservedAt', direction: 'DESC' })
      .then((page) => !ignore && setResult({ key, sales: page.content, count: page.totalElements }))
      .catch(() => !ignore && setResult({ key, sales: null, count: 0 }))
    return () => {
      ignore = true
    }
  }, [car.id, key])

  // A car that is for rent only is never sold: nothing to show
  if (car.purpose === 'RENT') return null

  const loading = result?.key !== key
  const sales = result?.sales
  // The sale that matters now: the open reservation, or else the completed sale (a cancelled one is history)
  const current = sales?.find((s) => s.status === 'RESERVED') ?? sales?.find((s) => s.status === 'COMPLETED')
  const canStart = car.status === 'AVAILABLE'

  return (
    <section className="card car-sale">
      <h2 className="card__title">
        <ShoppingBag size={18} />
        {t('Sale')}
      </h2>

      {loading ? (
        <div className="skeleton car-sale__skeleton" aria-busy="true" />
      ) : sales === null ? (
        <p className="car-sale__off">{t('The sale could not be loaded.')}</p>
      ) : current ? (
        <div className="car-sale__current">
          <SaleStatusBadge status={current.status} />
          <p className="car-sale__who">
            {current.status === 'RESERVED' ? t('Reserved for ') : t('Sold to ')}
            <Link to={`/customers/${current.customerId}`}>{current.customerName}</Link>
            <small>{formatDateOnly(current.soldAt ?? current.reservedAt)}</small>
          </p>
          <p className="car-sale__price">
            {num(current.salePrice)} <small>{t('MRU')}</small>
          </p>
          {current.status === 'RESERVED' && (
            <>
              <PaidBar sale={current} />
              <p className="car-sale__paid">
                {t('{{paid}} paid · {{left}} left', { paid: num(current.paidAmount), left: num(current.remainingAmount) })}
              </p>
            </>
          )}
        </div>
      ) : (
        <p className="car-sale__off">{canStart ? t('Not sold yet.') : t('No sale for this car.')}</p>
      )}

      {!loading && (
        <div className="car-sale__buttons">
          {current && (
            <Link to={`/sales/${current.id}`} className="btn btn--sm btn--primary">
              {t('Open the sale')}
              <ArrowRight size={16} />
            </Link>
          )}
          {!current && canStart && (
            <Link to={`/sales/new?carId=${car.id}`} className="btn btn--sm btn--primary">
              <Plus size={16} />
              {t('Reserve for a customer')}
            </Link>
          )}
          {result && result.count > 0 && (
            <Link to={`/sales?carId=${car.id}`} className="btn btn--sm">
              All sales ({result.count})
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
