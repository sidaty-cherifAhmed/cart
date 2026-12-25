// The four small tiles at the top of the dashboard: the money of this month.
// Each tile: a label, one number, and how it compares with the SAME DAYS of last month
// (on the 10th we compare days 1 to 10, not a whole month, or the first days of every month would look like a crash).
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { compactAmount } from '../charts/format'
import type { Money } from '../types/dashboard'
import { money as fullMoney } from '../utils/expense'
import './MoneyTiles.css'
import { t } from '../i18n'

type Tone = 'good' | 'bad' | 'flat'

interface Change {
  text: string
  tone: Tone
  direction?: 'up' | 'down'
}

const SAME_DAYS = t('vs last month')

// How a number moved, in %. `upIsGood`: more collected is good, more expenses is bad.
function percentChange(now: number, before: number, upIsGood: boolean): Change {
  if (before === 0 && now === 0) return { text: t('Nothing yet'), tone: 'flat' }
  if (before === 0) return { text: t('Nothing to compare yet'), tone: 'flat' }

  const percent = Math.round(((now - before) / before) * 100)
  if (percent === 0) return { text: `${t('No change')} ${SAME_DAYS}`, tone: 'flat' }

  const up = percent > 0
  return {
    text: `${Math.abs(percent)}% ${SAME_DAYS}`,
    tone: up === upIsGood ? 'good' : 'bad',
    direction: up ? 'up' : 'down',
  }
}

// The net can be near zero or negative, so a % would mislead: show the difference in money
function amountChange(now: number, before: number): Change {
  const difference = now - before
  if (difference === 0) return { text: `${t('No change')} ${SAME_DAYS}`, tone: 'flat' }
  const up = difference > 0
  return {
    text: `${up ? '+' : '-'}${compactAmount(Math.abs(difference))} ${SAME_DAYS}`,
    tone: up ? 'good' : 'bad',
    direction: up ? 'up' : 'down',
  }
}

interface Tile {
  key: string
  label: string
  value: number
  change?: Change
  hint?: string // used instead of a change
  to?: string // makes the tile a link
  alert?: boolean // something needs action: red edge
}

export default function MoneyTiles({ money }: { money: Money }) {
  const netBefore = money.collectedLastMonthSoFar - money.expensesLastMonthSoFar

  const tiles: Tile[] = [
    {
      key: 'collected',
      label: t('Collected this month'),
      value: money.collectedThisMonth,
      change: percentChange(money.collectedThisMonth, money.collectedLastMonthSoFar, true),
    },
    {
      key: 'expenses',
      label: t('Expenses this month'),
      value: money.expensesThisMonth,
      change: percentChange(money.expensesThisMonth, money.expensesLastMonthSoFar, false),
    },
    {
      key: 'net',
      label: t('Net this month'),
      value: money.netThisMonth,
      change: amountChange(money.netThisMonth, netBefore),
    },
    {
      key: 'owed',
      label: t('Owed to us'),
      value: money.owedToUs,
      hint: money.owedToUs > 0 ? t('Returned cars not paid yet') : t('Nobody owes us'),
      to: money.owedToUs > 0 ? '/rentals?view=unpaid' : undefined,
      alert: money.owedToUs > 0,
    },
  ]

  return (
    <section className="tiles" aria-label={t('Money this month')}>
      {tiles.map(({ key, label, value, change, hint, to, alert }) => {
        const body = (
          <>
            <p className="tile__label">{label}</p>
            <p className="tile__value" title={fullMoney(value)}>
              {compactAmount(value)} <span>{t('MRU')}</span>
            </p>
            {change ? (
              <p className={`tile__change tile__change--${change.tone}`}>
                {change.direction === 'up' && <ArrowUpRight size={14} />}
                {change.direction === 'down' && <ArrowDownRight size={14} />}
                {change.text}
              </p>
            ) : (
              <p className="tile__change tile__change--flat">{hint}</p>
            )}
          </>
        )
        const className = `card tile${alert ? ' tile--alert' : ''}`
        return to ? (
          <Link key={key} to={to} className={`${className} tile--link`}>
            {body}
          </Link>
        ) : (
          <div key={key} className={className}>
            {body}
          </div>
        )
      })}
    </section>
  )
}
