// The rentals list: toolbar (search, car, customer, quick views, period, sort), the rentals, pages.
// "New rental" opens as a window on top of this page (child route "new", see <Outlet /> at the end).
import { KeyRound, Plus, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import { ApiError } from '../api/client'
import { carPlaceholder, customerPlaceholder, fetchPickedCar, fetchPickedCustomer } from '../api/picked'
import { searchRentals } from '../api/rentals'
import Pagination from '../components/Pagination'
import RentalFilters from '../components/RentalFilters'
import RentalRow from '../components/RentalRow'
import { useDebounce } from '../hooks/useDebounce'
import { useUrlPick } from '../hooks/useUrlPick'
import type { PickedCar } from '../types/expense'
import type { Page } from '../types/page'
import type { Rental, RentalFiltersValue } from '../types/rental'
import type { PickedCustomer } from '../types/sale'
import { periodDates } from '../utils/expense'
import { viewFromAddress, viewParams } from '../utils/rental'
import './RentalsPage.css'
import { t } from '../i18n'

const PAGE_SIZE = 12
const NO_FILTERS: RentalFiltersValue = { text: '', view: 'all', period: 'all', from: '', to: '', sort: 'startAt:DESC' }

export default function RentalsPage() {
  const { search } = useLocation()
  // The list may open already on a view (/rentals?view=overdue); it is read once, when the page opens
  const [filters, setFilters] = useState<RentalFiltersValue>(() => ({ ...NO_FILTERS, view: viewFromAddress(search) }))
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry)

  // The car and the customer filters live in the address (/rentals?carId=5): their pages link here, and a refresh keeps them
  const [, setSearchParams] = useSearchParams()
  const [car, pickCar] = useUrlPick<PickedCar>('carId', fetchPickedCar, carPlaceholder)
  const [customer, pickCustomer] = useUrlPick<PickedCustomer>('customerId', fetchPickedCustomer, customerPlaceholder)

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Page<Rental> | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to

  // Wait until the user stops typing before asking the server
  const text = useDebounce(filters.text.trim(), 400)
  const { view, period, from, to, sort } = filters
  const carId = car?.id
  const customerId = customer?.id

  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as ['startAt' | 'expectedReturnAt' | 'actualReturnAt' | 'totalAmount' | 'createdAt', 'ASC' | 'DESC']
    const dates = periodDates(period, from, to)
    return {
      q: text,
      ...viewParams(view),
      carId,
      customerId,
      startedFrom: dates.from,
      startedTo: dates.to,
      sortBy,
      direction,
      page,
      size: PAGE_SIZE,
    }
  }, [text, view, period, from, to, carId, customerId, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    searchRentals(params)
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
  function changeFilters(patch: Partial<RentalFiltersValue>) {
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

  const hasFilters = filters.text !== '' || view !== 'all' || period !== 'all' || carId !== undefined || customerId !== undefined
  const rentals = data?.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{t('Rentals')}</h1>
          <p>
            {data
              ? t('{{count}} rental found', { count: data.totalElements })
              : t('Open a rental, take the car back, collect the payment')}
          </p>
        </div>
        <Link to={`/rentals/new${search}`} className="btn btn--primary">
          <Plus size={18} />
          {t('New rental')}
        </Link>
      </header>

      <RentalFilters value={filters} onChange={changeFilters} car={car} onCar={changeCar} customer={customer} onCustomer={changeCustomer} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div className="card rent-skeleton" aria-busy="true">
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
          <h2>{t('Could not load the rentals')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && rentals.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <KeyRound size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No rentals match your search')}</h2>
              <p>{t('Try a different word, another view, or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No rentals yet')}</h2>
              <p>{t('Open the first rental when a customer takes a car.')}</p>
              <Link to={`/rentals/new${search}`} className="btn btn--primary">
                <Plus size={18} />
                {t('New rental')}
              </Link>
            </>
          )}
        </div>
      )}

      {data && !error && rentals.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'rent-stale' : ''} aria-busy={loading}>
          <div className="card rent-card">
            <div className="rent-head" aria-hidden="true">
              <span>{t('Car')}</span>
              <span>{t('Customer')}</span>
              <span>{t('State')}</span>
              <span>{t('Started')}</span>
              <span className="rent-head__money">{t('Total')}</span>
              <span />
            </div>
            <ul className="rent-list">
              {rentals.map((rental) => (
                <RentalRow key={rental.id} rental={rental} />
              ))}
            </ul>
          </div>

          <Pagination page={page} size={PAGE_SIZE} totalElements={data.totalElements} totalPages={data.totalPages} onPage={goToPage} />
        </div>
      )}

      {/* The "New rental" window opens here, on top of the list */}
      <Outlet />
    </main>
  )
}
