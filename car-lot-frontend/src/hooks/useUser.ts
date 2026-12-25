import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { getUser } from '../api/users'
import type { User } from '../types/user'
import { t } from '../i18n'

// Loads one user by id. Used by the details page and the edit page.
// Returns { user, loading, error, retry, replace }; error is a ready-to-show message.
export function useUser(id: number) {
  // `result` belongs to one user id; if the id in the address differs, we are still loading
  const [result, setResult] = useState<{ id: number; user?: User; error?: string } | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    getUser(id)
      .then((user) => {
        if (!ignore) setResult({ id, user })
      })
      .catch((e) => {
        if (ignore) return
        const error =
          e instanceof ApiError && e.status === 404
            ? t('This account does not exist.')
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
    user: result?.user,
    error: result?.error,
    loading: result?.id !== id,
    retry: () => setReloadCount((n) => n + 1),
    // Swap in a fresher copy we already have (e.g. after activate / deactivate), without asking the server again
    replace: (updated: User) => setResult({ id, user: updated }),
  }
}
