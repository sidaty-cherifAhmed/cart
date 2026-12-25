// The home screen: what to do today, how the money goes, and how the stock stands.
// Each block loads on its own, so one that fails shows its own error and the others still work.
// The numbers refresh every 5 minutes (and with the button); the old numbers stay on screen until the new ones arrive.
import { CirclePlus, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getMoney, getStock, getTrends } from '../api/dashboard'
import AttentionSection from '../components/AttentionSection'
import BlockError from '../components/BlockError'
import DailyMoneyChart from '../components/DailyMoneyChart'
import ExpensesByCategoryChart from '../components/ExpensesByCategoryChart'
import MoneyTiles from '../components/MoneyTiles'
import MoneyTrendChart from '../components/MoneyTrendChart'
import SalesPerMonthChart from '../components/SalesPerMonthChart'
import StockStatusCard from '../components/StockStatusCard'
import { useLoad } from '../hooks/useLoad'
import './DashboardPage.css'
import { dateText, formatTime } from '../i18n/format'
import { t } from '../i18n'

function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return t('Good morning')
  if (hour < 18) return t('Good afternoon')
  return t('Good evening')
}

const todayText = () => dateText(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })

const REFRESH_EVERY_MS = 5 * 60 * 1000 // a dashboard left open on a screen refreshes itself every 5 minutes

const timeText = (date: Date) => formatTime(date)

export default function DashboardPage() {
  // Raising `tick` asks every block for fresh numbers
  const [tick, setTick] = useState(0)
  const [updatedAt, setUpdatedAt] = useState(() => new Date())
  const money = useLoad(getMoney, tick)
  const trends = useLoad(getTrends, tick)
  const stock = useLoad(getStock, tick)
  const refreshing = money.refreshing || trends.refreshing || stock.refreshing

  const refresh = useCallback(() => {
    setTick((n) => n + 1)
    setUpdatedAt(new Date())
  }, [])

  useEffect(() => {
    // Not while the tab is hidden: nobody is looking, so there is no need to ask the server
    const timer = setInterval(() => {
      if (!document.hidden) refresh()
    }, REFRESH_EVERY_MS)
    return () => clearInterval(timer)
  }, [refresh])

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{greeting()}</h1>
          <p>{todayText()}</p>
        </div>
        <div className="dash-actions">
          <span className="dash-updated">{t('Updated {{time}}', { time: timeText(updatedAt) })}</span>
          <button type="button" className="btn btn--icon" onClick={refresh} aria-label={t('Refresh the numbers')} title={t('Refresh')}>
            <RefreshCw size={18} className={refreshing ? 'is-spinning' : ''} />
          </button>
          <Link to="/cars/new" className="btn btn--primary">
            <CirclePlus size={18} />
            {t('Add car')}
          </Link>
        </div>
      </header>

      <div className={refreshing ? 'dash is-refreshing' : 'dash'} aria-busy={refreshing}>
        {/* The money of this month: four small tiles */}
        {money.loading && (
          <div className="tiles" aria-busy="true">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="skeleton tile-skeleton" />
            ))}
          </div>
        )}
        {money.error && (
          <div className="tiles">
            <BlockError message={money.error} onRetry={money.retry} />
          </div>
        )}
        {money.data && <MoneyTiles money={money.data} />}

        {/* The grid of the dashboard. On a phone the cells stack in this order, so "needs action" comes first.
            On a big screen: 3 columns; the charts take 2 and the side cells take the third (see DashboardPage.css). */}
        <div className="dash-grid">
          <div className="dash-attn">
            <AttentionSection refreshKey={tick} />
          </div>

          <div className="dash-trends">
            {trends.loading && <div className="skeleton chart-skeleton" aria-busy="true" />}
            {trends.error && <BlockError message={trends.error} onRetry={trends.retry} />}
            {trends.data && <MoneyTrendChart trends={trends.data} />}
          </div>

          {/* The money block already shows its own error in the tiles above */}
          <div className="dash-daily">
            {money.loading && <div className="skeleton chart-skeleton" aria-busy="true" />}
            {money.data && <DailyMoneyChart money={money.data} />}
          </div>

          <div className="dash-status">
            {stock.loading && <div className="skeleton chart-skeleton" aria-busy="true" />}
            {stock.error && <BlockError message={stock.error} onRetry={stock.retry} />}
            {stock.data && <StockStatusCard stock={stock.data} />}
          </div>

          <div className="dash-expenses">
            {money.loading && <div className="skeleton chart-skeleton" aria-busy="true" />}
            {money.data && <ExpensesByCategoryChart money={money.data} />}
          </div>

          {/* The sales come from the same answer as the 6-month chart: its loading and error are shown there */}
          <div className="dash-sales">
            {trends.loading && <div className="skeleton chart-skeleton" aria-busy="true" />}
            {trends.data && <SalesPerMonthChart trends={trends.data} />}
          </div>
        </div>
      </div>
    </main>
  )
}
