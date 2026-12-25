// One page of results (PageResponse.java). Every list endpoint (cars, customers...) answers with this shape.
export interface Page<T> {
  content: T[]
  page: number // zero-based
  size: number
  totalElements: number
  totalPages: number
}
