// Reads and writes the saved session in localStorage.
// Kept outside React so both AuthContext and the API client can use it.
import type { Role } from '../api/auth'

const STORAGE_KEY = 'car-lot-session'

export interface Session {
  token: string
  role: Role
}

export function loadSession(): Session | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as Session) : null
  } catch {
    return null // corrupted data or storage blocked: act as logged out
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
}
