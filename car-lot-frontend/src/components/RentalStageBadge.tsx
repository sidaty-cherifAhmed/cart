// The pill (with a dot) showing where a rental is: out, overdue, to pay, ready to close, closed, cancelled.
// Colors live in ui/ui.css (same family as the car's and the sale's badges).
import type { Rental } from '../types/rental'
import { rentalStage, STAGE_LABELS } from '../utils/rental'

export default function RentalStageBadge({ rental }: { rental: Rental }) {
  const stage = rentalStage(rental)
  return (
    <span className={`badge badge--${stage}`}>
      <i aria-hidden="true" />
      {STAGE_LABELS[stage]}
    </span>
  )
}
