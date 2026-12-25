// The cashbook (owner only): every payment and refund of the shop, with filters. Payments are recorded on a sale,
// so each row links back to its sale. The backend has no "total" for payments, so none is shown here.
import { ArrowLeft, Landmark, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { searchPayments } from '../api/payments'
import PaymentFilters from '../components/PaymentFilters'
import PaymentRow from '../components/PaymentRow'
import Pagination from '../components/Pagination'
import { useDebounce } from '../hooks/useDebounce'
import type { Page } from '../types/page'
import type { Payment, PaymentFiltersValue } from '../types/payment'
import { paymentRange } from '../utils/payment'
import './PaymentsPage.css'
import { t } from '../i18n'

const PAGE_SIZE = 15
const NO_FILTERS: PaymentFiltersValue = { reference: '', type: 'all', method: 'all', period: 'all', from: '', to: '', sort: 'paidAt:DESC' }

export default function PaymentsPage() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(0) // zero-based, like the backend
  const [reloadCount, setReloadCount] = useState(0) // bump it to fetch again (Retry)

  // Results of the last finished request. `data` keeps the previous results while a new request runs.
  const [data, setData] = useState<Page<Payment> | null>(null)
  const [error, setError] = useState('')
  const [fetchedKey, setFetchedKey] = useState('') // which request the state above belongs to

  // Wait until the user stops typing before asking the server
  const reference = useDebounce(filters.reference.trim(), 400)
  const { type, method, period, from, to, sort } = filters

  const params = useMemo(() => {
    const [sortBy, direction] = sort.split(':') as ['paidAt' | 'amount', 'ASC' | 'DESC']
    return {
      reference,
      type: type === 'all' ? undefined : type,
      method: method === 'all' ? undefined : method,
      ...paymentRange(period, from, to),
      sortBy,
      direction,
      page,
      size: PAGE_SIZE,
    }
  }, [reference, type, method, period, from, to, sort, page])

  const requestKey = JSON.stringify([params, reloadCount])
  const loading = fetchedKey !== requestKey // still waiting for the answer to the current request

  useEffect(() => {
    let ignore = false // if the inputs change again, drop this outdated answer

    searchPayments(params)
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
  function changeFilters(patch: Partial<PaymentFiltersValue>) {
    setFilters((current) => {
      const next = { ...current, ...patch }
      // the backend refuses "from" after "to": keep the pair in order
      if (patch.from && next.to && patch.from > next.to) next.to = patch.from
      if (patch.to && next.from && patch.to < next.from) next.from = patch.to
      return next
    })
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

  const hasFilters = filters.reference !== '' || type !== 'all' || method !== 'all' || period !== 'all'
  const payments = data?.content ?? []
  const showSkeleton = loading && (!data || error)

  return (
    <main className="page">
      <Link to="/sales" className="crumb">
        <ArrowLeft size={16} />
        {t('All sales')}
      </Link>

      <header className="page-head">
        <div>
          <h1>{t('Payments')}</h1>
          <p>
            {data
              ? t('{{count}} payment found', { count: data.totalElements })
              : t('Every payment and refund of the shop')}
          </p>
        </div>
      </header>

      <PaymentFilters value={filters} onChange={changeFilters} />

      {/* Exactly one of these is shown */}
      {showSkeleton && (
        <div className="card payments-skeleton" aria-busy="true">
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
          <h2>{t('Could not load the payments')}</h2>
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {data && !error && payments.length === 0 && !loading && (
        <div className="card state">
          <span className="state__icon">{hasFilters ? <SearchX size={26} /> : <Landmark size={26} />}</span>
          {hasFilters ? (
            <>
              <h2>{t('No payments match your search')}</h2>
              <p>{t('Try another period or remove some filters.')}</p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t('Clear filters')}
              </button>
            </>
          ) : (
            <>
              <h2>{t('No payments yet')}</h2>
              <p>{t('Payments are recorded on a sale. Open a sale and add the first one.')}</p>
              <Link to="/sales" className="btn">
                {t('Go to the sales')}
              </Link>
            </>
          )}
        </div>
      )}

      {data && !error && payments.length > 0 && (
        // While a new request runs, the old results stay visible but faded
        <div className={loading ? 'payments-stale' : ''} aria-busy={loading}>
          <div className="card payments-card">
            <ul className="payments-list">
              {payments.map((payment) => (
                <PaymentRow key={payment.id} payment={payment} showSale />
              ))}
            </ul>
          </div>

          <Pagination page={page} size={PAGE_SIZE} totalElements={data.totalElements} totalPages={data.totalPages} onPage={goToPage} />
        </div>
      )}
    </main>
  )
}
