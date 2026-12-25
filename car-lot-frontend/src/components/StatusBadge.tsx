// The colored pill (with a dot) showing a car's status. Colors live in ui/ui.css.
import type { CarStatus } from '../types/car'
import { label } from '../utils/car'

export default function StatusBadge({ status }: { status: CarStatus }) {
  return (
    <span className={`badge badge--${status.toLowerCase()}`}>
      <i aria-hidden="true" />
      {label(status)}
    </span>
  )
}
