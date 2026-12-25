import { useEffect, useState } from 'react'
import { getCar } from '../api/cars'
import { ApiError } from '../api/client'
import type { Car } from '../types/car'
import { t } from '../i18n'

// Loads one car by id. Used by the details page and the edit page.
// Returns { car, loading, error, retry, replace }; error is a ready-to-show message.
export function useCar(id: number) {
  // `result` belongs to one car id; if the id in the address differs, we are still loading
  const [result, setResult] = useState<{ id: number; car?: Car; error?: string } | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    getCar(id)
      .then((car) => {
        if (!ignore) setResult({ id, car })
      })
      .catch((e) => {
        if (ignore) return
        const error =
          e instanceof ApiError && e.status === 404
            ? t('This car does not exist.')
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
    car: result?.car,
    error: result?.error,
    loading: result?.id !== id,
    retry: () => setReloadCount((n) => n + 1),
    // Swap in a fresher copy we already have (e.g. after a status change), without asking the server again
    replace: (updated: Car) => setResult({ id, car: updated }),
  }
}
