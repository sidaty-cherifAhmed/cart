// Talks to the backend's /api/users endpoints (see UserController.java).
import type { Page } from '../types/page'
import type {
  ChangePasswordRequest,
  CreateUserRequest,
  ResetPasswordRequest,
  UpdateActiveRequest,
  UpdateUserRequest,
  User,
  UserSearchParams,
} from '../types/user'
import { api } from './client'

// GET /api/users?q=ahmed&role=WORKER&active=true&page=0&size=20&sortBy=fullName&direction=ASC
// Every filter is optional. Errors arrive as ApiError (see client.ts).
export async function searchUsers(params: UserSearchParams = {}): Promise<Page<User>> {
  // axios already skips undefined values; we also drop empty strings,
  // so an empty search box doesn't send "?q=" to the server.
  const cleaned = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))

  const { data } = await api.get<Page<User>>('/api/users', { params: cleaned })
  return data
}

// GET /api/users/{id}. A missing user arrives as ApiError with status 404 ("User not found").
export async function getUser(id: number): Promise<User> {
  const { data } = await api.get<User>(`/api/users/${id}`)
  return data
}

// POST /api/users (owner only). Returns the new user; "role" is OWNER or WORKER (WORKER if left out), always active.
// A duplicate phone arrives as ApiError 409 ("A user with this phone already exists").
export async function createUser(request: CreateUserRequest): Promise<User> {
  const { data } = await api.post<User>('/api/users', request)
  return data
}

// PUT /api/users/{id}: edits name and phone (send both). Returns the updated user.
export async function updateUser(id: number, request: UpdateUserRequest): Promise<User> {
  const { data } = await api.put<User>(`/api/users/${id}`, request)
  return data
}

// PATCH /api/users/{id}/active (owner only). Returns the updated user.
// An owner account is refused with 400 ("Owner accounts cannot be deactivated").
export async function setUserActive(id: number, active: boolean): Promise<User> {
  const body: UpdateActiveRequest = { active }
  const { data } = await api.patch<User>(`/api/users/${id}/active`, body)
  return data
}

// PATCH /api/users/{id}/password: the owner sets a new password for a worker who forgot theirs. Returns nothing (204).
// An owner account is refused with 400: owners change their own password with changeMyPassword.
export async function resetWorkerPassword(id: number, newPassword: string): Promise<void> {
  const body: ResetPasswordRequest = { newPassword }
  await api.patch(`/api/users/${id}/password`, body)
}

// PUT /api/users/me/password: change MY password. Returns nothing (204).
// A wrong current password arrives as ApiError 400 ("Current password is incorrect").
export async function changeMyPassword(currentPassword: string, newPassword: string): Promise<void> {
  const body: ChangePasswordRequest = { currentPassword, newPassword }
  await api.put('/api/users/me/password', body)
}

// GET /api/auth/me (AuthController.java): who is logged in. It is about users, so it lives here.
export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/api/auth/me')
  return data
}
