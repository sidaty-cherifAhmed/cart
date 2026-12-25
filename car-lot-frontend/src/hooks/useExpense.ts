import { useEffect, useState } from 'react'
import { getExpense } from '../api/expenses'
import { ApiError } from '../api/client'
import type { Expense } from '../types/expense'
import { t } from '../i18n'

// Loads one expense by id (for the edit window).
// Returns { expense, loading, error, retry }; error is a ready-to-show message.
export function useExpense(id: number) {
  // `result` belongs to one expense id; if the id in the address differs, we are still loading
  const [result, setResult] = useState<{ id: number; expense?: Expense; error?: string } | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    getExpense(id)
      .then((expense) => {
        if (!ignore) setResult({ id, expense })
      })
      .catch((e) => {
        if (ignore) return
        const error =
          e instanceof ApiError && e.status === 404
            ? t('This expense does not exist.')
            : e instanceof ApiError
              ? e.message
              : t('Something went wrong')
        setResult({ id, error })
      })

    return () => {
      ignore = true
    }
  }, [id, reloadCount])

  return {
    expense: result?.expense,
    error: result?.error,
    loading: result?.id !== id,
    retry: () => setReloadCount((n) => n + 1),
  }
}
