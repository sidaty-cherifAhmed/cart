import { useEffect, useState } from 'react'

// Asks for the record named in the address of a "new" window (/sales/new?carId=5, /rentals/new?customerId=3).
// Returns undefined while it is still asking; null when there is none, or the id was wrong (then the person
// simply chooses); else the record. The form is only drawn after the answer, because its starting values are read once.
// `fetchOne` must keep the same identity (declare it outside the component).
export function useFromAddress<T>(id: number | null, fetchOne: (id: number) => Promise<T>): T | null | undefined {
  const [found, setFound] = useState<{ id: number; item: T | null } | null>(null)

  useEffect(() => {
    if (!id) return
    let ignore = false
    fetchOne(id)
      .then((item) => !ignore && setFound({ id, item }))
      .catch(() => !ignore && setFound({ id, item: null }))
    return () => {
      ignore = true
    }
  }, [id, fetchOne])

  if (!id) return null
  return found?.id === id ? found.item : undefined
}
