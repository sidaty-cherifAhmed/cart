// The expenses list: toolbar (search, car, category, period, sort), the total of what is shown, the expenses, pages.
// Add and edit open as windows on top of this page (child routes "new" and ":id/edit", see <Outlet /> at the end).
import { Plus, Receipt, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import { getCar } from '../api/cars'
import { ApiError } from '../api/client'
import { deleteExpense, getExpenseTotal, searchExpenses } from '../api/expenses'
import ConfirmDialog from '../components/ConfirmDialog'
import ExpenseFilters from '../components/ExpenseFilters'
import ExpenseRow from '../components/ExpenseRow'
import Pagination from '../components/Pagination'
import { useDebounce } from '../hooks/useDebounce'
import type { Expense, ExpenseFiltersValue, ExpenseOutlet, ExpenseTotal, PickedCar } from '../types/expense'
import type { Page } from '../types/page'
import { categoryInfo, formatDay, money, periodRange } from '../utils/expense'
import './ExpensesPage.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

const PAGE_SIZE = 12
const NO_FILTERS: ExpenseFiltersValue = { text: '', category: 'all', period: 'all', from: '', to: '', sort: 'spentAt:DESC' }

interface Result {
  list: Page<Expense>
  total: ExpenseTotal
}

export default function ExpensesPage() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry, or after a save)

  // The car filter lives in the address (/expenses?carId=5): the car page links here, and a refresh keeps it
  const [searchParams, setSearchParams] = useSearchParams()
  const { search } = useLocation()
  const carId = Number(searchParams.get('carId')) || undefined
  const [pickedCar, setPickedCar] = useState<PickedCar | null>(null) // knows the name of the car in the address
  const car: PickedCar | null = carId ? (pickedCar?.id === carId ? pickedCar : { id: carId, name: t('Car #{{id}}', { id: carId }), plate: null }) : null

  // An address like /expenses?carId=5 only has the id: ask for the name to show it in the filter
  useEffect(() => {
    if (!carId || pickedCar?.id === carId) return
    let ignore = false
    getCar(carId)
      .then((c) => !ignore && setPickedCar({ id: c.id, name: `${c.brand} ${c.model}`, plate: c.plateNumber }))
      .catch(() => {}) // the placeholder name stays; the list will just be empty
    return () => {
      ignore = true
    }
  }, [carId, pickedCar])

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to
  const [toDelete, setToDelete] = useState<Expense | null>(null)

  // Wait until the user stops typing before asking the server
  const text = useDebounce(filters.text.trim(), 400)
  const { category, period, from, to, sort } = filters

  // The filters the list AND the total share (the backend's /total takes the same ones)
  const where = useMemo(
    () => ({
      carId,
      text,
      category: category === 'all' ? undefined : category,
      ...periodRange(period, from, to),
    }),
    [carId, text, category, period, from, to],
  )

  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as ['spentAt' | 'amount' | 'createdAt', 'ASC' | 'DESC']
    return { ...where, sortBy, direction, page, size: PAGE_SIZE }
  }, [where, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    // the list and its total are asked together, so they always match
    Promise.all([searchExpenses(params), getExpenseTotal(where)])
      .then(([list, total]) => {
        if (ignore) return
        setData({ list, total })
        setError('')
        setFetchedKey(requestKey)
      })
      .catch((e) => {
        if (ignore) return
        setError(e instanceof ApiError ? e.message : t('Something went wrong'))
        setFetchedKey(requestKey)
      })

    return () => {
      ignore = true
    }
  }, [params, where, requestKey])

  // A new search or filter always starts again from the first page
  function changeFilters(patch: Partial<ExpenseFiltersValue>) {
    setFilters((current) => {
      const next = { ...current, ...patch }
      // the backend refuses "from" after "to": keep the pair in order
      if (patch.from && next.to && patch.from > next.to) next.to = patch.from
      if (patch.to && next.from && patch.to < next.from) next.from = patch.to
      return next
    })
    setPage(0)
  }

  function changeCar(next: PickedCar | null) {
    if (next) setPickedCar(next)
    setSearchParams(next ? { carId: String(next.id) } : {}, { replace: true })
    setPage(0)
  }

  function clearFilters() {
    setFilters(NO_FILTERS)
    setSearchParams({}, { replace: true })
    setPage(0)
  }

  function goToPage(newPage: number) {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reload = () => setReloadCount((n) => n + 1)

  async function confirmDelete() {
    if (!toDelete) return
    await deleteExpense(toDelete.id) // if it fails, the dialog shows the reason
    // deleting the last expense of a page: go back one page instead of showing an empty one
    if (data && data.list.content.length === 1 && page > 0) setPage(page - 1)
    else reload()
    setToDelete(null)
  }

  const hasFilters = filters.text !== '' || category !== 'all' || period !== 'all' || carId !== undefined
  const expenses = data?.list.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{t('Expenses')}</h1>
          <p>
            {data
              ? t('{{count}} expense found', { count: data.total.count })
              : t('Repairs, papers, washes and everything else spent on the cars')}
          </p>
        </div>
        <Link to={`/expenses/new${search}`} className="btn btn--primary">
          <Plus size={18} />
          {t('Add expense')}
        </Link>
      </header>

      <ExpenseFilters value={filters} onChange={changeFilters} car={car} onCar={changeCar} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div aria-busy="true">
          <div className="skeleton exp-skeleton exp-skeleton--total" />
          <div className="card exp-skeleton-list">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="skeleton" />
            ))}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{t('Could not load the expenses')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={reload}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && expenses.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <Receipt size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No expenses match your search')}</h2>
              <p>{t('Try a different word, another period, or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No expenses yet')}</h2>
              <p>{t('Record the first one to see how much each car costs you.')}</p>
              <Link to={`/expenses/new${search}`} className="btn btn--primary">
                <Plus size={18} />
                {t('Add expense')}
              </Link>
            </>
          )}
        </div>
      )}

      {data && !error && expenses.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'exp-stale' : ''} aria-busy={loading}>
          <section className="exp-total" aria-label={t('Total of the expenses shown')}>
            <div>
              <p className="exp-total__label">{t('Total spent')}</p>
              <p className="exp-total__value">
                {num(data.total.totalAmount)} <span>{t('MRU')}</span>
              </p>
            </div>
            <p className="exp-total__note">
              {data.total.count} {data.total.count === 1 ? 'expense' : 'expenses'}
              {hasFilters && <span> · with the filters above</span>}
            </p>
          </section>

          <div className="card exp-card">
            <div className="exp-head" aria-hidden="true">
              <span />
              <span>{t('Expense')}</span>
              <span className="exp-head__meta">
                <span>{t('Car')}</span>
                <span>{t('Date')}</span>
              </span>
              <span className="exp-head__amount">{t('Amount')}</span>
              <span />
            </div>
            <ul className="exp-list">
              {expenses.map((expense) => (
                <ExpenseRow key={expense.id} expense={expense} onDelete={setToDelete} />
              ))}
            </ul>
          </div>

          <Pagination
            page={page}
            size={PAGE_SIZE}
            totalElements={data.list.totalElements}
            totalPages={data.list.totalPages}
            onPage={goToPage}
          />
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title={t('Delete this expense?')}
          message={t('{{category}} · {{amount}} on {{car}}, {{date}}. This cannot be undone.', { category: categoryInfo(toDelete.category).label, amount: money(toDelete.amount), car: toDelete.carName, date: formatDay(toDelete.spentAt) })}
          confirmLabel={t('Delete')}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}

      {/* The "Add expense" and "Edit expense" windows open here, on top of the list */}
      <Outlet context={{ reload } satisfies ExpenseOutlet} />
    </main>
  )
}
