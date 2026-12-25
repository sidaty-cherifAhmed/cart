// TypeScript shapes of the customer data. They mirror the backend DTOs
// (CustomerResponse.java, CustomerRequest.java, CustomerSearchCriteria.java, BlacklistRequest.java).

// What the API returns for a customer. Fields the backend allows to be empty are "| null".
export interface Customer {
  id: number
  fullName: string
  phone: string
  nationalId: string | null
  licenseNumber: string | null
  // The ID and license photos are sensitive, so the API only says whether they exist.
  // The image itself is fetched separately, through a protected endpoint.
  hasIdPhoto: boolean
  hasLicensePhoto: boolean
  blacklisted: boolean
  blacklistReason: string | null // set only while blacklisted
  notes: string | null
  createdAt: string
}

// What we send to create or update a customer (a full replacement: leave out an optional field and it is cleared)
export interface CustomerRequest {
  fullName: string
  phone: string
  nationalId?: string | null
  licenseNumber?: string | null
  notes?: string | null
}

// Body of PATCH /api/customers/{id}/blacklist. A reason is required when blacklisting.
export interface BlacklistRequest {
  blacklisted: boolean
  reason?: string | null
}

// The two documents kept for a customer. The value is what appears in the URL: /documents/{type}
export type DocumentType = 'id' | 'license'

// Search filters (CustomerSearchCriteria.java + paging/sorting params). All optional.
export interface CustomerSearchParams {
  q?: string // one box: name, phone or national ID
  blacklisted?: boolean // true = only blacklisted, false = only the others, left out = everyone
  page?: number // zero-based
  size?: number
  sortBy?: 'createdAt' | 'fullName' // the only two the backend allows
  direction?: 'ASC' | 'DESC'
}

// What the user picked in the filter bar. '' means "no filter".
export interface CustomerFiltersValue {
  q: string
  blacklisted: 'all' | 'blacklisted' | 'clear'
  sort: string // "sortBy:direction", e.g. "fullName:ASC"
}

// What the customer page hands to the edit window that opens on top of it (route customers/:id/edit)
export interface CustomerOutlet {
  customer: Customer
  replace: (customer: Customer) => void
}
