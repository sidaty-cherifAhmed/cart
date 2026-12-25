import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { listRentalPayments } from '../api/payments'
import { getRental } from '../api/rentals'
import type { Payment } from '../types/payment'
import type { Rental } from '../types/rental'
import { t } from '../i18n'

// Loads one rental AND its payments together (GET /api/rentals/{id} and GET /api/rentals/{id}/payments).
// `version` is bumped by the page after something was saved: the data is asked again, and the old data stays
// on screen until the new one arrives (so the page does not blink).
// Returns { rental, payments, loading, error, retry }; error is a ready-to-show message.
export function useRental(id: number, version: number) {
  // `result` belongs to one rental id; if the id in the address differs, we are still loading
  const [result, setResult] = useState<{ id: number; rental?: Rental; payments?: Payment[]; error?: string } | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let ignore = false

    Promise.all([getRental(id), listRentalPayments(id)])
      .then(([rental, payments]) => {
        if (!ignore) setResult({ id, rental, payments })
      })
      .catch((e) => {
        if (ignore) return
        const error =
          e instanceof ApiError && e.status === 404
            ? t('This rental does not exist.')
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
    rental: result?.rental,
    payments: result?.payments ?? [],
    error: result?.error,
    loading: result?.id !== id,
    retry: () => setRetryCount((n) => n + 1),
  }
}
