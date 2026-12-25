import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import { t } from '../i18n'

// Loads one thing from the backend when the screen opens, and again whenever `refreshKey` changes. Used by the
// dashboard blocks. Returns { data, error, loading, refreshing, retry }; `error` is a ready-to-show message.
//
// - First load:  `loading` is true, `data` is null.
// - Refresh (refreshKey changed): `data` KEEPS the old answer and `refreshing` is true until the new one arrives, so the
//   screen can fade the old numbers instead of flashing a skeleton. If a refresh fails, the old numbers stay and no
//   error is shown: stale numbers are better than a broken block, and the next refresh tries again.
// - Retry (after an error on the first load): starts again from scratch.
//
// `fetcher` must keep the same identity between renders: pass a function declared at the top of a file
// (for example `getMoney`), never an arrow function written inside the component.
export function useLoad<T>(fetcher: () => Promise<T>, refreshKey = 0) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [answeredKey, setAnsweredKey] = useState('') // the request the state above belongs to
  const hasData = useRef(false)

  const requestKey = `${reloadCount}:${refreshKey}`

  useEffect(() => {
    let ignore = false // if the screen closes, or a newer request starts, drop this outdated answer

    fetcher()
      .then((result) => {
        if (ignore) return
        hasData.current = true
        setData(result)
        setError('')
        setAnsweredKey(requestKey)
      })
      .catch((e) => {
        if (ignore) return
        if (!hasData.current) setError(e instanceof ApiError ? e.message : t('Something went wrong'))
        setAnsweredKey(requestKey)
      })

    return () => {
      ignore = true
    }
  }, [fetcher, requestKey])

  return {
    data,
    error,
    loading: data === null && error === '',
    refreshing: data !== null && answeredKey !== requestKey,
    retry: () => {
      hasData.current = false
      setError('')
      setData(null)
      setReloadCount((n) => n + 1)
    },
  }
}
