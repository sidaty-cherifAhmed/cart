// One expense as a row: category icon, what it was, the car, the date and who recorded it, the amount, and the
// edit / delete buttons. On a phone it stacks; from 900px it becomes a table row (the page draws the column titles).
import { Pencil, Trash2 } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import type { Expense } from '../types/expense'
import { categoryInfo, formatDay } from '../utils/expense'
import './ExpenseRow.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

interface Props {
  expense: Expense
  onDelete: (expense: Expense) => void
}

export default function ExpenseRow({ expense, onDelete }: Props) {
  const { search } = useLocation() // keep "?carId=5" when the edit window opens
  const { label, icon: Icon } = categoryInfo(expense.category)

  return (
    <li className="exp-row">
      <span className="exp-row__icon" aria-hidden="true">
        <Icon size={20} />
      </span>

      <div className="exp-row__what">
        <strong>{label}</strong>
        <span className={expense.description ? '' : 'is-none'}>{expense.description ?? t('No description')}</span>
      </div>

      <div className="exp-row__meta">
        <Link to={`/cars/${expense.carId}`} className="exp-row__car">
          <strong>{expense.carName}</strong>
          {expense.carPlateNumber && <span>{expense.carPlateNumber}</span>}
        </Link>
        <p className="exp-row__when">
          <time dateTime={expense.spentAt}>{formatDay(expense.spentAt)}</time>
          <span>{t('by {{name}}', { name: expense.createdByName })}</span>
        </p>
      </div>

      <p className="exp-row__amount">
        {num(expense.amount)} <small>{t('MRU')}</small>
      </p>

      <div className="exp-row__actions">
        <Link to={`/expenses/${expense.id}/edit${search}`} className="btn btn--icon btn--sm" aria-label={t('Edit this expense ({{category}})', { category: label })}>
          <Pencil size={16} />
        </Link>
        <button
          type="button"
          className="btn btn--icon btn--sm btn--danger"
          aria-label={t('Delete this expense ({{category}})', { category: label })}
          onClick={() => onDelete(expense)}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  )
}
