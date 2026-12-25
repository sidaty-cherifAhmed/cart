// The pill (with a dot) showing a sale's status. Colors live in ui/ui.css (same family as the car's StatusBadge).
import type { SaleStatus } from '../types/sale'
import { statusLabel } from '../utils/sale'

export default function SaleStatusBadge({ status }: { status: SaleStatus }) {
  return (
    <span className={`badge badge--${status.toLowerCase()}`}>
      <i aria-hidden="true" />
      {statusLabel(status)}
    </span>
  )
}
