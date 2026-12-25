// A small card on the car's page: how much has been spent on this car, with shortcuts to the list and to add one.
// It uses the backend's /api/expenses/total?carId=...
import { Plus, Receipt } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getExpenseTotal } from '../api/expenses'
import type { ExpenseTotal } from '../types/expense'
import './CarExpenses.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export default function CarExpenses({ carId }: { carId: number }) {
  // `result` belongs to one car; for another car we are loading again. null total = it failed (the card stays quiet).
  const [result, setResult] = useState<{ carId: number; total: ExpenseTotal | null } | null>(null)

  useEffect(() => {
    let ignore = false
    getExpenseTotal({ carId })
      .then((total) => !ignore && setResult({ carId, total }))
      .catch(() => !ignore && setResult({ carId, total: null }))
    return () => {
      ignore = true
    }
  }, [carId])

  const loading = result?.carId !== carId
  const total = result?.total

  return (
    <section className="card car-exp">
      <h2 className="card__title">
        <Receipt size={18} />
        {t('Expenses')}
      </h2>

      {loading ? (
        <div className="skeleton car-exp__skeleton" aria-busy="true" />
      ) : total ? (
        <p className="car-exp__total">
          {num(total.totalAmount)} <span>{t('MRU')}</span>
          <small>
            {total.count === 0 ? t('Nothing spent yet') : t('across {{count}} expense', { count: total.count })}
          </small>
        </p>
      ) : (
        <p className="car-exp__off">{t('The total could not be loaded.')}</p>
      )}

      <div className="car-exp__buttons">
        <Link to={`/expenses?carId=${carId}`} className="btn btn--sm">
          {t('View all')}
        </Link>
        <Link to={`/expenses/new?carId=${carId}`} className="btn btn--sm">
          <Plus size={16} />
          {t('Add expense')}
        </Link>
      </div>
    </section>
  )
}
