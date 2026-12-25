// Route /expenses/:id/edit: the "Edit expense" window, on top of the expenses list.
// It loads the expense itself (GET /api/expenses/{id}), so a deep link or a refresh works too.
import { RefreshCw, TriangleAlert } from 'lucide-react'
import { useLocation, useNavigate, useOutletContext, useParams } from 'react-router'
import { updateExpense } from '../api/expenses'
import ExpenseForm from '../components/ExpenseForm'
import Modal from '../components/Modal'
import { useExpense } from '../hooks/useExpense'
import type { ExpenseOutlet, ExpenseRequest } from '../types/expense'
import { categoryInfo, formatDay, money } from '../utils/expense'
import { expenseToFormValues } from '../utils/expenseForm'
import { t } from '../i18n'

export default function EditExpensePage() {
  const id = Number(useParams().id)
  const { reload } = useOutletContext<ExpenseOutlet>()
  const navigate = useNavigate()
  const { search } = useLocation()
  const { expense, loading, error, retry } = useExpense(id)
  const back = `/expenses${search}`

  async function handleSubmit(request: ExpenseRequest) {
    await updateExpense(id, request)
    reload() // the list (and its total) shows the new values
    navigate(back)
  }

  return (
    <Modal
      title={t('Edit expense')}
      subtitle={expense ? `${categoryInfo(expense.category).label} · ${money(expense.amount)} · ${formatDay(expense.spentAt)}` : undefined}
      closeTo={back}
    >
      {loading && <div className="skeleton" style={{ height: 280 }} aria-busy="true" />}

      {!loading && error && (
        <div className="state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{error}</h2>
          <p>{t('The expense could not be loaded.')}</p>
          <button type="button" className="btn" onClick={retry}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {!loading && expense && (
        <ExpenseForm initial={expenseToFormValues(expense)} submitLabel="Save changes" cancelTo={back} onSubmit={handleSubmit} />
      )}
    </Modal>
  )
}
