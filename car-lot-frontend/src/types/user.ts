// TypeScript shapes of the user (staff account) data. They mirror the backend DTOs
// (UserResponse.java, CreateUserRequest.java, UpdateActiveRequest.java, UserSearchCriteria.java).
import type { Role } from '../api/auth'

export type { Role }

// What the API returns for a user. The password is never sent, only whether the account is usable.
export interface User {
  id: number
  fullName: string
  phone: string
  role: Role // OWNER or WORKER
  active: boolean // false = deactivated: the person can no longer log in
}

// What we send to add an account (POST /api/users, owner only). New accounts are always active.
export interface CreateUserRequest {
  fullName: string
  phone: string
  password: string // 6 to 72 characters (72 is BCrypt's limit)
  role?: Role // left out = WORKER (the backend's default)
}

// Body of PUT /api/users/{id} (UpdateUserRequest.java): name and phone, both required. The role cannot change.
// If the phone changes, that person's old login stops working and they must log in again.
export interface UpdateUserRequest {
  fullName: string
  phone: string
}

// Body of PATCH /api/users/{id}/password (ResetPasswordRequest.java): the owner sets a worker's new password
export interface ResetPasswordRequest {
  newPassword: string // 6 to 72 characters
}

// Body of PUT /api/users/me/password (ChangePasswordRequest.java): you must know your current password
export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string // 6 to 72 characters, different from the current one
}

// Body of PATCH /api/users/{id}/active (owner only). Owner accounts cannot be deactivated.
export interface UpdateActiveRequest {
  active: boolean
}

// Search filters (UserSearchCriteria.java + paging/sorting params). All optional.
// Note the backend's parameter is called "active", not "isActive".
export interface UserSearchParams {
  q?: string // one box: full name or phone
  role?: Role
  active?: boolean // true = only active, false = only deactivated, left out = everyone
  page?: number // zero-based
  size?: number
  sortBy?: 'createdAt' | 'fullName' // the only two the backend allows
  direction?: 'ASC' | 'DESC'
}

// What the user picked in the filter bar. 'all' means "no filter".
export interface UserFiltersValue {
  q: string
  role: 'all' | Role
  status: 'all' | 'active' | 'inactive'
  sort: string // "sortBy:direction", e.g. "fullName:ASC"
}

// What the account page hands to the edit window that opens on top of it (route team/:id/edit)
export interface UserOutlet {
  user: User
  replace: (user: User) => void
}
