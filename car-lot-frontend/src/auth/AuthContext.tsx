// Keeps the logged-in session (token + role) available to the whole app,
// and remembers it in localStorage so a page refresh doesn't log you out.
// It also loads "me" (GET /api/auth/me): the name and id of the person who is logged in.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { login as loginRequest } from '../api/auth'
import { getMe } from '../api/users'
import type { User } from '../types/user'
import { clearSession, loadSession, saveSession, type Session } from './storage'

interface AuthContextValue {
  session: Session | null
  me: User | null // null until the server answers (the app works without it, e.g. the menu shows the role)
  isLoggedIn: boolean
  isOwner: boolean
  setMe: (user: User) => void // after I edit my own account, so the menu shows the new name
  login: (phone: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Starts from the session saved by a previous visit (if any)
  const [session, setSession] = useState<Session | null>(loadSession)
  const [me, setMe] = useState<User | null>(null)

  // Ask who we are whenever a token appears (login, or a page refresh with a saved session)
  const token = session?.token
  useEffect(() => {
    if (!token) return
    let ignore = false
    getMe()
      .then((user) => {
        if (!ignore) setMe(user)
      })
      .catch(() => {}) // not critical; a dead token is handled by the 401 rule in client.ts
    return () => {
      ignore = true
    }
  }, [token])

  // Calls the API; if it fails, the ApiError propagates so the form can show it.
  async function login(phone: string, password: string) {
    const { token, role } = await loginRequest(phone, password)
    const newSession = { token, role }
    saveSession(newSession)
    setSession(newSession)
  }

  function logout() {
    clearSession()
    setMe(null)
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{ session, me, setMe, isLoggedIn: session !== null, isOwner: session?.role === 'OWNER', login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Usage in any component: const { session, login, logout } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
