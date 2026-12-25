// The team list: toolbar (search, role, status, sort), the staff accounts as cards, and pages.
// The owner also gets the "Add account" button and an activate / deactivate button on each worker card.
import { RefreshCw, SearchX, TriangleAlert, UserCog, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet } from 'react-router'
import { ApiError } from '../api/client'
import { searchUsers } from '../api/users'
import { useAuth } from '../auth/AuthContext'
import ActiveToggle from '../components/ActiveToggle'
import Pagination from '../components/Pagination'
import UserCard from '../components/UserCard'
import UserFilters from '../components/UserFilters'
import { useDebounce } from '../hooks/useDebounce'
import type { Page } from '../types/page'
import type { User, UserFiltersValue } from '../types/user'
import './TeamPage.css'
import { t } from '../i18n'

const PAGE_SIZE = 12
const NO_FILTERS: UserFiltersValue = { q: '', role: 'all', status: 'all', sort: 'createdAt:DESC' }

export default function TeamPage() {
  const { isOwner } = useAuth()
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry button)

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Page<User> | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to

  // Wait until the user stops typing before asking the server
  const q = useDebounce(filters.q.trim(), 400)
  const { role, status, sort } = filters

  // Everything the request depends on. When one of these changes, the effect runs again.
  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as ['createdAt' | 'fullName', 'ASC' | 'DESC']
    return {
      q,
      role: role === 'all' ? undefined : role,
      // the chips say "any / active / inactive"; the API wants true, false or nothing (parameter "active")
      active: status === 'all' ? undefined : status === 'active',
      sortBy,
      direction,
      page,
      size: PAGE_SIZE,
    }
  }, [q, role, status, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    searchUsers(params)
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
  function changeFilters(patch: Partial<UserFiltersValue>) {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }

  function clearFilters() {
    setFilters(NO_FILTERS)
    setPage(0)
  }

  // After activate / deactivate: swap the new version of that one account into the list, no reload.
  // (With a status filter on, the card stays until the next search, greyed or not, which is less jumpy.)
  function replaceUser(updated: User) {
    setData((current) =>
      current ? { ...current, content: current.content.map((u) => (u.id === updated.id ? updated : u)) } : current,
    )
  }

  function goToPage(newPage: number) {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = filters.q !== '' || filters.role !== 'all' || filters.status !== 'all'
  const users = data?.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{t('Team')}</h1>
          <p>
            {data
              ? t('{{count}} account found', { count: data.totalElements })
              : t('Staff accounts and who can log in')}
          </p>
        </div>
        {isOwner && (
          <Link to="/team/new" className="btn btn--primary">
            <UserPlus size={18} />
            {t('Add account')}
          </Link>
        )}
      </header>

      <UserFilters value={filters} onChange={changeFilters} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div className="team-grid" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="team-skeleton card">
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
          <h2>{t('Could not load the team')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && users.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <UserCog size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No accounts match your search')}</h2>
              <p>{t('Try a different word or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No accounts yet')}</h2>
              <p>{t('Staff accounts will appear here.')}</p>
            </>
          )}
        </div>
      )}

      {data && !error && users.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'team-stale' : ''} aria-busy={loading}>
          <div className="team-grid">
            {users.map((user) => (
              <UserCard
                key={user.id}
                user={user}
                // Only the owner switches accounts on and off, and never an owner account
                actions={
                  isOwner && user.role === 'WORKER' ? <ActiveToggle user={user} onUpdated={replaceUser} small /> : null
                }
              />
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

      {/* The "Add account" window (route "new") opens here, on top of the list */}
      <Outlet />
    </main>
  )
}
