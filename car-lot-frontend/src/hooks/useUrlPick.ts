import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

// A filter that lives in the address (/sales?carId=5): other pages link to it, and a refresh keeps it.
// The address only has the id, so this asks for the record once to know its name (for the filter's button).
// Returns [the chosen item or null, a function to choose another one or clear it].
// `fetchOne` must keep the same identity (declare it outside the component).
export function useUrlPick<T extends { id: number }>(
  param: string,
  fetchOne: (id: number) => Promise<T>,
  placeholder: (id: number) => T, // shown until the real name arrives (or forever, if the id is wrong)
): [T | null, (item: T | null) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const id = Number(searchParams.get(param)) || undefined
  const [known, setKnown] = useState<T | null>(null)

  useEffect(() => {
    if (!id || known?.id === id) return
    let ignore = false
    fetchOne(id)
      .then((item) => !ignore && setKnown(item))
      .catch(() => {}) // the placeholder stays; the list will just be empty
    return () => {
      ignore = true
    }
  }, [id, known, fetchOne])

  function choose(item: T | null) {
    if (item) setKnown(item)
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (item) next.set(param, String(item.id))
        else next.delete(param)
        return next
      },
      { replace: true },
    )
  }

  const picked = id ? (known?.id === id ? known : placeholder(id)) : null
  return [picked, choose]
}
