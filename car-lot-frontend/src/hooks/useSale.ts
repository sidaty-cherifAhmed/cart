import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { listSalePayments } from '../api/payments'
import { getSale } from '../api/sales'
import type { Payment } from '../types/payment'
import type { Sale } from '../types/sale'
import { t } from '../i18n'

// Loads one sale AND its payments together (GET /api/sales/{id} and GET /api/sales/{id}/payments).
// `version` is bumped by the page after something was saved: the data is asked again, and the old data stays
// on screen until the new one arrives (so the page does not blink).
// Returns { sale, payments, loading, error, retry }; error is a ready-to-show message.
export function useSale(id: number, version: number) {
  // `result` belongs to one sale id; if the id in the address differs, we are still loading
  const [result, setResult] = useState<{ id: number; sale?: Sale; payments?: Payment[]; error?: string } | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let ignore = false

    Promise.all([getSale(id), listSalePayments(id)])
      .then(([sale, payments]) => {
        if (!ignore) setResult({ id, sale, payments })
      })
      .catch((e) => {
        if (ignore) return
        const error =
          e instanceof ApiError && e.status === 404
            ? t('This sale does not exist.')
            : e instanceof ApiError
              ? e.message
              : t('Something went wrong')
        setResult({ id, error })
      })

    return () => {
      ignore = true
    }
  }, [id, version, retryCount])

  return {
    sale: result?.sale,
    payments: result?.payments ?? [],
    error: result?.error,
    loading: result?.id !== id,
    retry: () => setRetryCount((n) => n + 1),
  }
}
