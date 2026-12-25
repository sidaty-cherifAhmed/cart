// Talks to the backend's POST /api/auth/login (see AuthController.java).
import { api } from './client'

export type Role = 'OWNER' | 'WORKER'

// Same shape as LoginResponse.java
export interface LoginResponse {
  token: string
  role: Role
}

// Errors arrive as ApiError (see client.ts), e.g. "Invalid phone or password"
export async function login(phone: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/api/auth/login', { phone, password })
  return data
}
