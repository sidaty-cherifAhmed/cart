import { useEffect, useState } from 'react'
import { getCustomer } from '../api/customers'
import { ApiError } from '../api/client'
import type { Customer } from '../types/customer'
import { t } from '../i18n'

// Loads one customer by id. Used by the details page (and later the edit page).
// Returns { customer, loading, error, retry, replace }; error is a ready-to-show message.
export function useCustomer(id: number) {
  // `result` belongs to one customer id; if the id in the address differs, we are still loading
  const [result, setResult] = useState<{ id: number; customer?: Customer; error?: string } | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    getCustomer(id)
      .then((customer) => {
        if (!ignore) setResult({ id, customer })
      })
      .catch((e) => {
        if (ignore) return
        const error =
          e instanceof ApiError && e.status === 404
            ? t('This customer does not exist.')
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
    customer: result?.customer,
    error: result?.error,
    loading: result?.id !== id,
    retry: () => setReloadCount((n) => n + 1),
    // Swap in a fresher copy we already have (e.g. after a blacklist change), without asking the server again
    replace: (updated: Customer) => setResult({ id, customer: updated }),
  }
}
