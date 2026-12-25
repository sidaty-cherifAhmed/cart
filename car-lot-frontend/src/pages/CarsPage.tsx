// The cars list: toolbar (search, filters, view switch), the cars as cards or a table, and pages.
import { CarFront, CirclePlus, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet } from 'react-router'
import { searchCars } from '../api/cars'
import { ApiError } from '../api/client'
import CarCard from '../components/CarCard'
import CarFilters, { type CarsView } from '../components/CarFilters'
import CarsTable from '../components/CarsTable'
import Pagination from '../components/Pagination'
import { useDebounce } from '../hooks/useDebounce'
import type { Car, CarFiltersValue } from '../types/car'
import type { Page } from '../types/page'
import './CarsPage.css'
import { t } from '../i18n'

const PAGE_SIZE = 12
const NO_FILTERS: CarFiltersValue = { q: '', status: '', purpose: '', sort: 'createdAt:DESC' }
const VIEW_KEY = 'car-lot-cars-view'

// Remember the grid / table choice between visits
function loadView(): CarsView {
  try {
    return localStorage.getItem(VIEW_KEY) === 'table' ? 'table' : 'grid'
  } catch {
    return 'grid'
  }
}

export default function CarsPage() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry button)
  const [view, setView] = useState<CarsView>(loadView)

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Page<Car> | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to

  // Wait until the user stops typing before asking the server
  const q = useDebounce(filters.q.trim(), 400)
  const { status, purpose, sort } = filters

  // Everything the request depends on. When one of these changes, the effect runs again.
  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as [string, 'ASC' | 'DESC']
    return {
      q,
      status: status || undefined,
      purpose: purpose || undefined,
      sortBy,
      direction,
      page,
      size: PAGE_SIZE,
    }
  }, [q, status, purpose, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    searchCars(params)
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
  }, [params, reloadCount, requestKey])

  // A new search or filter always starts again from the first page
  function changeFilters(patch: Partial<CarFiltersValue>) {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }

  function clearFilters() {
    setFilters(NO_FILTERS)
    setPage(0)
  }

  function changeView(newView: CarsView) {
    setView(newView)
    try {
      localStorage.setItem(VIEW_KEY, newView)
    } catch {
      /* storage blocked: the choice just won't be remembered */
    }
  }

  function goToPage(newPage: number) {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = filters.q !== '' || filters.status !== '' || filters.purpose !== ''
  const cars = data?.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{t('Cars')}</h1>
          <p>{data ? t('{{count}} car found', { count: data.totalElements }) : t('Your inventory')}</p>
        </div>
        <Link to="/cars/new" className="btn btn--primary">
          <CirclePlus size={18} />
          {t('Add car')}
        </Link>
      </header>

      <CarFilters value={filters} onChange={changeFilters} view={view} onViewChange={changeView} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div className="cars-grid" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="cars-skeleton card">
              <div className="skeleton" />
              <div className="skeleton" />
              <div className="skeleton" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{t('Could not load the cars')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && cars.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <CarFront size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No cars match your search')}</h2>
              <p>{t('Try a different word or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No cars yet')}</h2>
              <p>{t('Add your first car to start building your inventory.')}</p>
              <Link to="/cars/new" className="btn btn--primary">
                <CirclePlus size={18} />
                {t('Add car')}
              </Link>
            </>
          )}
        </div>
      )}

      {data && !error && cars.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'cars-stale' : ''} aria-busy={loading}>
          {view === 'table' ? (
            <CarsTable cars={cars} />
          ) : (
            <div className="cars-grid">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            size={PAGE_SIZE}
            totalElements={data.totalElements}
            totalPages={data.totalPages}
            onPage={goToPage}
          />
        </div>
      )}

      {/* The "Add car" window (route "new") opens here, on top of the list */}
      <Outlet />
    </main>
  )
}
