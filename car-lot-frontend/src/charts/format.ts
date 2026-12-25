import { num, dateText } from '../i18n/format'
import { t } from '../i18n'
// Number formats shared by the charts.

// Axis ticks: written in full under 10,000 (0 / 2,000 / 4,000) and compact above (10K / 250K / 1.2M).
// One style per axis, so a tick never mixes "4,000" with "12K" next to each other on the same axis.
export function axisNumber(value: number | string): string {
  const n = Number(value)
  const abs = Math.abs(n)
  if (abs < 10_000) return num(n)
  if (abs < 1_000_000) return t('{{value}}K', { value: trim(n / 1_000) })
  return t('{{value}}M', { value: trim(n / 1_000_000) })
}

// The value of a big tile or figure: compact, so "1,348,000" fits as "1.3M". The exact amount stays in the
// tooltip (title) of the tile and in the table views.
export function compactAmount(value: number): string {
  return axisNumber(value)
}

// 12.0 -> "12", 12.5 -> "12.5"
function trim(n: number): string {
  return String(Math.round(n * 10) / 10)
}

// "2026-11" -> "Nov" (the month name for the axis); with the year when asked: "Nov 2026"
export function monthLabel(month: string, withYear = false): string {
  const [year, m] = month.split('-').map(Number)
  const name = dateText(new Date(year, m - 1, 1), { month: 'short' })
  return withYear ? `${name} ${year}` : name
}

// "2026-12-01" -> "1 Dec". We build the date from its parts: new Date("2026-12-01") means midnight in UTC,
// which can show the day before in some time zones.
export function dayLabel(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return dateText(new Date(y, m - 1, d), { day: 'numeric', month: 'short' })
}
