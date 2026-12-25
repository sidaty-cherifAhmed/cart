import { useEffect, useState } from 'react'

// Returns `value`, but only after it stopped changing for `delay` ms.
// Used so typing in the search box doesn't call the server on every keystroke.
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer) // typing again cancels the pending update
  }, [value, delay])

  return debounced
}
