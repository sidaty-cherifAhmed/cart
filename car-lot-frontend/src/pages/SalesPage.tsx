// The sales list: toolbar (search, car, customer, status, terms, period, sort), the sales, pages.
// "New sale" opens as a window on top of this page (child route "new", see <Outlet /> at the end).
import { Landmark, Plus, RefreshCw, SearchX, ShoppingBag, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import { ApiError } from '../api/client'
import { carPlaceholder, customerPlaceholder, fetchPickedCar, fetchPickedCustomer } from '../api/picked'
import { searchSales } from '../api/sales'
import { useAuth } from '../auth/AuthContext'
import Pagination from '../components/Pagination'
import SaleFilters from '../components/SaleFilters'
import SaleRow from '../components/SaleRow'
import { useDebounce } from '../hooks/useDebounce'
import { useUrlPick } from '../hooks/useUrlPick'
import type { PickedCar } from '../types/expense'
import type { Page } from '../types/page'
import type { PickedCustomer, Sale, SaleFiltersValue } from '../types/sale'
import { periodDates } from '../utils/expense'
import { filtersFromAddress } from '../utils/sale'
import './SalesPage.css'
import { t } from '../i18n'

const PAGE_SIZE = 12
const NO_FILTERS: SaleFiltersValue = { text: '', status: 'all', terms: 'all', period: 'all', from: '', to: '', sort: 'reservedAt:DESC' }

export default function SalesPage() {
  const { isOwner } = useAuth()
  const { search } = useLocation()
  // The list may open already filtered (/sales?status=RESERVED&terms=INSTALLMENT); it is read once, when the page opens
  const [filters, setFilters] = useState<SaleFiltersValue>(() => ({ ...NO_FILTERS, ...filtersFromAddress(search) }))
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry)

  // The car and the customer filters live in the address (/sales?carId=5): their pages link here, and a refresh keeps them
  const [, setSearchParams] = useSearchParams()
  const [car, pickCar] = useUrlPick<PickedCar>('carId', fetchPickedCar, carPlaceholder)
  const [customer, pickCustomer] = useUrlPick<PickedCustomer>('customerId', fetchPickedCustomer, customerPlaceholder)

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Page<Sale> | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to

  // Wait until the user stops typing before asking the server
  const text = useDebounce(filters.text.trim(), 400)
  const { status, terms, period, from, to, sort } = filters
  const carId = car?.id
  const customerId = customer?.id

  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as ['reservedAt' | 'soldAt' | 'salePrice' | 'createdAt', 'ASC' | 'DESC']
    const dates = periodDates(period, from, to)
    return {
      q: text,
      status: status === 'all' ? undefined : status,
      paymentTerms: terms === 'all' ? undefined : terms,
      carId,
      customerId,
      reservedFrom: dates.from,
      reservedTo: dates.to,
      sortBy,
      direction,
      page,
      size: PAGE_SIZE,
    }
  }, [text, status, terms, period, from, to, carId, customerId, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    searchSales(params)
      .then((result) => {
        if (ignore) return
        setData(result)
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
  }, [params, requestKey])

  // A new search or filter always starts again from the first page
  function changeFilters(patch: Partial<SaleFiltersValue>) {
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
    pickCar(next)
    setPage(0)
  }

  function changeCustomer(next: PickedCustomer | null) {
    pickCustomer(next)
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

  const hasFilters = filters.text !== '' || status !== 'all' || terms !== 'all' || period !== 'all' || carId !== undefined || customerId !== undefined
  const sales = data?.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{t('Sales')}</h1>
          <p>{data ? t('{{count}} sale found', { count: data.totalElements }) : t('Reserve a car, take payments, complete the sale')}</p>
        </div>
        <div className="sales-head__buttons">
          {/* The cashbook shows every payment of the shop: the owner's page */}
          {isOwner && (
            <Link to="/payments" className="btn">
              <Landmark size={18} />
              {t('Payments')}
            </Link>
          )}
          <Link to={`/sales/new${search}`} className="btn btn--primary">
            <Plus size={18} />
            {t('New sale')}
          </Link>
        </div>
      </header>

      <SaleFilters value={filters} onChange={changeFilters} car={car} onCar={changeCar} customer={customer} onCustomer={changeCustomer} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div className="card sale-skeleton" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{t('Could not load the sales')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && sales.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <ShoppingBag size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No sales match your search')}</h2>
              <p>{t('Try a different word, another period, or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No sales yet')}</h2>
              <p>{t('Reserve a car for a customer to start the first one.')}</p>
              <Link to={`/sales/new${search}`} className="btn btn--primary">
                <Plus size={18} />
                {t('New sale')}
              </Link>
            </>
          )}
        </div>
      )}

      {data && !error && sales.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'sale-stale' : ''} aria-busy={loading}>
          <div className="card sale-card">
            <div className="sale-head" aria-hidden="true">
              <span>{t('Car')}</span>
              <span>{t('Customer')}</span>
              <span>{t('Status')}</span>
              <span>{t('Paid')}</span>
              <span className="sale-head__price">{t('Price')}</span>
              <span />
            </div>
            <ul className="sale-list">
              {sales.map((sale) => (
                <SaleRow key={sale.id} sale={sale} />
              ))}
            </ul>
          </div>

          <Pagination page={page} size={PAGE_SIZE} totalElements={data.totalElements} totalPages={data.totalPages} onPage={goToPage} />
        </div>
      )}

      {/* The "New sale" window opens here, on top of the list */}
      <Outlet />
    </main>
  )
}
