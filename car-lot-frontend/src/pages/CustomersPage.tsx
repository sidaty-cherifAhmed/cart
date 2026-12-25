// The customers list: toolbar (search, blacklist filter, sort), the customers as cards, and pages.
import { RefreshCw, SearchX, TriangleAlert, UserPlus, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet } from 'react-router'
import { searchCustomers } from '../api/customers'
import { ApiError } from '../api/client'
import CustomerCard from '../components/CustomerCard'
import CustomerFilters from '../components/CustomerFilters'
import Pagination from '../components/Pagination'
import { useDebounce } from '../hooks/useDebounce'
import type { Customer, CustomerFiltersValue } from '../types/customer'
import type { Page } from '../types/page'
import './CustomersPage.css'
import { t } from '../i18n'

const PAGE_SIZE = 12
const NO_FILTERS: CustomerFiltersValue = { q: '', blacklisted: 'all', sort: 'createdAt:DESC' }

export default function CustomersPage() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry button)

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Page<Customer> | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to

  // Wait until the user stops typing before asking the server
  const q = useDebounce(filters.q.trim(), 400)
  const { blacklisted, sort } = filters

  // Everything the request depends on. When one of these changes, the effect runs again.
  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as ['createdAt' | 'fullName', 'ASC' | 'DESC']
    return {
      q,
      // the chips say "all / in good standing / blacklisted"; the API wants true, false or nothing
      blacklisted: blacklisted === 'all' ? undefined : blacklisted === 'blacklisted',
      sortBy,
      direction,
      page,
      size: PAGE_SIZE,
    }
  }, [q, blacklisted, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    searchCustomers(params)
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
  function changeFilters(patch: Partial<CustomerFiltersValue>) {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }

  function clearFilters() {
    setFilters(NO_FILTERS)
    setPage(0)
  }

  function goToPage(newPage: number) {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = filters.q !== '' || filters.blacklisted !== 'all'
  const customers = data?.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{t('Customers')}</h1>
          <p>
            {data
              ? t('{{count}} customer found', { count: data.totalElements })
              : t('The people you sell and rent to')}
          </p>
        </div>
        <Link to="/customers/new" className="btn btn--primary">
          <UserPlus size={18} />
          {t('Add customer')}
        </Link>
      </header>

      <CustomerFilters value={filters} onChange={changeFilters} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div className="customers-grid" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="customers-skeleton card">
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
          <h2>{t('Could not load the customers')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && customers.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <Users size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No customers match your search')}</h2>
              <p>{t('Try a different word or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No customers yet')}</h2>
              <p>{t('Add your first customer to start building your records.')}</p>
              <Link to="/customers/new" className="btn btn--primary">
                <UserPlus size={18} />
                {t('Add customer')}
              </Link>
            </>
          )}
        </div>
      )}

      {data && !error && customers.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'customers-stale' : ''} aria-busy={loading}>
          <div className="customers-grid">
            {customers.map((customer) => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>

          <Pagination
            page={page}
            size={PAGE_SIZE}
            totalElements={data.totalElements}
            totalPages={data.totalPages}
            onPage={goToPage}
          />
        </div>
      )}

      {/* The "Add customer" window (route "new") opens here, on top of the list */}
      <Outlet />
    </main>
  )
}
