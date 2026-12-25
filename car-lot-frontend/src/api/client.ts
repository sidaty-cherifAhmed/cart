// The one axios instance every API call goes through.
// It adds the login token to each request and turns every failure into an ApiError.
import axios from 'axios'
import { clearSession, loadSession } from '../auth/storage'
import { serverMessage } from '../i18n/serverMessage'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

// Same shape as ErrorResponse.java: { status, message }. status 0 = server unreachable.
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const api = axios.create({ baseURL: API_URL })

// Before every request: attach "Authorization: Bearer <token>" if we are logged in.
api.interceptors.request.use((config) => {
  const session = loadSession()
  if (session) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

// After every response: normalize errors.
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error

    if (!error.response) {
      throw new ApiError(0, serverMessage('Cannot reach the server. Check your connection.'))
    }

    const { status } = error.response
    let data = error.response.data

    // When we ask for a file (responseType "blob"), an error body also arrives as a blob: read it as text
    // so the backend's message ("This customer has no id document") is not lost.
    if (data instanceof Blob) {
      try {
        data = JSON.parse(await data.text())
      } catch {
        data = null
      }
    }

    // 401 on a request that carried a token = the token expired: go back to the login page.
    // (A wrong password on the login form has no token, so it is not affected.)
    if (status === 401 && error.config?.headers?.Authorization) {
      clearSession()
      window.location.reload()
    }

    throw new ApiError(status, serverMessage(data?.message ?? 'Something went wrong'))
  },
)
