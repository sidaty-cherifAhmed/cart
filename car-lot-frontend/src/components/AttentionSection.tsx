// "Needs action today": ONE card with four rows, each a thing that waits for a decision.
// A row with something to do is a link to the filtered list, with a red icon; a calm row is grey and says so.
// The numbers say how many, how much money, and how long the worst one has waited, so the owner knows whom to call first.
import { Banknote, CalendarClock, ChevronRight, CircleCheck, Clock, KeyRound, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { getAttention } from '../api/dashboard'
import { useLoad } from '../hooks/useLoad'
import type { Attention, AttentionItem } from '../types/dashboard'
import { money } from '../utils/expense'
import { plural } from '../utils/text'
import BlockError from './BlockError'
import './AttentionSection.css'
import { t } from '../i18n'

interface Row {
  key: string
  icon: LucideIcon
  label: string
  item: AttentionItem
  line: string // the small line under the label when something needs action
  to: string // the list that opens
}

// "less than a day" for 0, "3 days" for 3
const length = (days: number | null) => (days === null || days === 0 ? t('less than a day') : plural(days, 'day'))

function rows(a: Attention): Row[] {
  return [
    {
      key: 'overdue',
      icon: Clock,
      label: t('Cars not back yet'),
      item: a.overdueRentals,
      line: t('The longest is late by {{time}}', { time: length(a.overdueRentals.oldestDays) }),
      to: '/rentals?view=overdue',
    },
    {
      key: 'unpaid',
      icon: Banknote,
      label: t('Waiting for payment'),
      item: a.unpaidRentals,
      line: t('{{amount}} to collect · the oldest came back {{time}} ago', { amount: money(a.unpaidRentals.amount ?? 0), time: length(a.unpaidRentals.oldestDays) }),
      to: '/rentals?view=unpaid',
    },
    {
      key: 'installments',
      icon: CalendarClock,
      label: t('Late installments'),
      item: a.lateInstallments,
      line: t('{{amount}} overdue · the worst is late by {{time}}', { amount: money(a.lateInstallments.amount ?? 0), time: length(a.lateInstallments.oldestDays) }),
      to: '/sales?status=RESERVED&terms=INSTALLMENT',
    },
    {
      key: 'reservations',
      icon: KeyRound,
      label: t('Reservations waiting'),
      item: a.longReservations,
      line: t('More than {{limit}} · the longest is {{time}} old', { limit: plural(a.reservationDaysLimit, 'day'), time: length(a.longReservations.oldestDays) }),
      to: '/sales?status=RESERVED',
    },
  ]
}

// `refreshKey`: when the page raises it, the numbers are asked again (the old ones stay until the new ones arrive)
export default function AttentionSection({ refreshKey = 0 }: { refreshKey?: number }) {
  const { data: attention, error, loading, retry } = useLoad(getAttention, refreshKey)

  if (error) return <BlockError message={error} onRetry={retry} />

  const list = attention ? rows(attention) : []
  const todo = list.filter((row) => row.item.count > 0).length

  return (
    <section className="card attn" aria-label={t('Needs action today')} aria-busy={loading}>
      <header className="attn__head">
        <h2>{t('Needs action today')}</h2>
        {attention && (
          <p className={todo > 0 ? 'attn__summary attn__summary--alert' : 'attn__summary'}>
            {todo > 0 ? t('{{n}} of 4 need you', { n: todo }) : t('Everything is under control')}
          </p>
        )}
      </header>

      {loading && (
        <div className="attn__list">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="skeleton attn__skeleton" />
          ))}
        </div>
      )}

      {attention && (
        <ul className="attn__list">
          {list.map(({ key, icon: Icon, label, item, line, to }) => {
            const alert = item.count > 0
            const content = (
              <>
                <span className="attn__chip">{alert ? <Icon size={18} /> : <CircleCheck size={18} />}</span>
                <span className="attn__text">
                  <span className="attn__label">{label}</span>
                  <span className="attn__line">{alert ? line : t('Nothing to do')}</span>
                </span>
                <span className="attn__count">{item.count}</span>
                {alert && <ChevronRight className="attn__go" size={16} />}
              </>
            )
            return (
              <li key={key}>
                {alert ? (
                  <Link to={to} className="attn__row attn__row--alert">
                    {content}
                  </Link>
                ) : (
                  <div className="attn__row">{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
