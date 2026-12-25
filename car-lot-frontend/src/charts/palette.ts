// The colors of every chart, in one place.
// The data colors were checked with the dataviz validator (lightness band, chroma floor, color-blind separation of
// neighbours, contrast), on the white surface of a card. Do not change a hex by eye: re-run the validator.
import type { CarStatus } from '../types/car'

// Text and chrome: the neutral inks of the app (see index.css). The data is the only thing that is colored.
export const INK = {
  primary: '#0e0e10', // values, titles
  secondary: '#44444a', // axis text, legend
  muted: '#787880', // small hints
  grid: '#e3e3e3', // hairline grid
  baseline: '#d2d2d2', // the axis line
  surface: '#ffffff', // the card (tooltips and gaps between marks use it too)
} as const

// Slots 1 and 2 of the validated default palette. A chart with ONE series uses the first.
// A chart with two series that must be told apart (money in / money out) uses both, in this order.
export const SERIES = {
  first: '#257de0', // blue
  second: '#f47230', // orange
} as const

// One color per car status. Nominal categories (swapping the order would not change the meaning), so categorical.
// Validated in this order (available, reserved, rented, maintenance, sold): all hard checks pass. The yellow and the
// orange are under 3:1 on white, so the chart ALWAYS has visible labels, a legend, hover values and a table view.
export const STATUS_COLORS: Record<CarStatus, string> = {
  AVAILABLE: '#008a17', // green: ready to go
  RESERVED: '#f2a600', // amber: promised to someone
  RENTED: '#257de0', // blue: out on the road
  MAINTENANCE: '#f47230', // orange: in the workshop
  SOLD: '#6a4ce2', // violet: gone
}

// A label printed INSIDE a colored block: white, except near-black on the yellow (white is unreadable on it).
export function labelOn(fill: string): string {
  return fill === STATUS_COLORS.RESERVED ? '#0b0b0b' : '#ffffff'
}
