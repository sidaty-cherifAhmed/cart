// Small helpers that turn raw rental data into text for the screen.
import type { PickedCar } from '../types/expense'
import type { PickedCustomer } from '../types/sale'
import type { Rental, RentalView } from '../types/rental'
import { t } from '../i18n'

// The quick views of the list. Each one is a mix of the status and the two special filters.
export const VIEWS: { value: RentalView; label: string }[] = [
  { value: 'all', label: t('All') },
  { value: 'out', label: t('Active') },
  { value: 'overdue', label: t('Overdue') },
  { value: 'unpaid', label: t('To pay') },
  { value: 'closed', label: t('Closed') },
  { value: 'cancelled', label: t('Cancelled') },
]

// A link can open the list on a view: /rentals?view=overdue (the dashboard does this). Anything else means "all".
export function viewFromAddress(search: string): RentalView {
  const view = new URLSearchParams(search).get('view')
  return VIEWS.find((v) => v.value === view)?.value ?? 'all'
}

// The filters the backend wants for each view
export function viewParams(view: RentalView): { status?: 'ACTIVE' | 'CLOSED' | 'CANCELLED'; overdue?: boolean; unpaid?: boolean } {
  switch (view) {
    case 'out':
      return { status: 'ACTIVE' }
    case 'overdue':
      return { status: 'ACTIVE', overdue: true }
    case 'unpaid':
      return { unpaid: true }
    case 'closed':
      return { status: 'CLOSED' }
    case 'cancelled':
      return { status: 'CANCELLED' }
    default:
      return {}
  }
}

// Where a rental is in its life. The status alone is not enough: an ACTIVE rental can be out, late, or already
// returned and waiting for the money. The badge and the actions follow this stage.
export type RentalStage = 'out' | 'overdue' | 'topay' | 'ready' | 'closed' | 'cancelled'

export const STAGE_LABELS: Record<RentalStage, string> = {
  out: t('Out'),
  overdue: t('Overdue'),
  topay: t('To pay'),
  ready: t('Ready to close'),
  closed: t('Closed'),
  cancelled: t('Cancelled'),
}

export function rentalStage(rental: Rental, now: Date = new Date()): RentalStage {
  if (rental.status === 'CLOSED') return 'closed'
  if (rental.status === 'CANCELLED') return 'cancelled'
  if (rental.actualReturnAt === null) return new Date(rental.expectedReturnAt) < now ? 'overdue' : 'out'
  return (rental.remainingAmount ?? 0) > 0 ? 'topay' : 'ready'
}

// Every STARTED 24 hours counts as a day, with a minimum of 1 (the same rule as Rental.countDays in the backend).
// Examples: 2 hours = 1 day, exactly 24 hours = 1 day, 24 hours and 1 minute = 2 days.
export function countDays(start: Date, end: Date): number {
  const seconds = Math.floor((end.getTime() - start.getTime()) / 1000)
  return Math.max(1, Math.ceil(seconds / 86400))
}

// "3 days" / "1 day"
export const daysText = (days: number) => t('{{count}} day', { count: days })

// How late a rental is, as words: "2 days late", "5 hours late"
export function lateText(expectedReturnAt: string, now: Date = new Date()): string {
  const hours = Math.floor((now.getTime() - new Date(expectedReturnAt).getTime()) / 3600000)
  if (hours >= 24) return t('{{time}} late', { time: daysText(Math.floor(hours / 24)) })
  return t('{{time}} late', { time: t('{{count}} hour', { count: Math.max(1, hours) }) })
}

// The car and the customer of a rental, the way the pickers show them
export function carOfRental(rental: Rental): PickedCar {
  return { id: rental.carId, name: rental.carName, plate: rental.carPlateNumber }
}

export function customerOfRental(rental: Rental): PickedCustomer {
  return { id: rental.customerId, name: rental.customerName, phone: rental.customerPhone }
}
