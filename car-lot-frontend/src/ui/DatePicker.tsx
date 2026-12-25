// A date field with its own calendar popup (the browser's <input type="date"> can't be styled).
// The value is text in the format "2026-11-23", exactly what the backend expects, or "" when empty.
// Keyboard: arrows move by day / week, PageUp / PageDown change month, Enter picks, Esc closes.
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import './DatePicker.css'
import { dateText } from '../i18n/format'
import { t } from '../i18n'

interface Props {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  max?: string // the last day that can be chosen ("2026-11-29"); later days are greyed out
  min?: string // the first day that can be chosen; earlier days are greyed out
  className?: string
}

const WEEKDAYS = ['Mo', t('Tu'), t('We'), t('Th'), t('Fr'), t('Sa'), t('Su')] // weeks start on Monday

const pad = (n: number) => String(n).padStart(2, '0')
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// "2026-11-23" -> Date at local midnight (null if the text is empty or not a date)
function fromIso(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null
}

const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)
const addMonths = (d: Date, months: number) => new Date(d.getFullYear(), d.getMonth() + months, 1)
const sameDay = (a: Date, b: Date) => toIso(a) === toIso(b)

const monthTitle = (d: Date) => dateText(d, { month: 'long', year: 'numeric' })
const shortDate = (d: Date) => dateText(d, { day: 'numeric', month: 'short', year: 'numeric' })
const longDate = (d: Date) =>
  dateText(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function DatePicker({ value, onChange, label, placeholder = t('Select a date'), max, min, className = '' }: Props) {
  const selected = fromIso(value)
  const [today] = useState(() => new Date()) // read once when the field appears

  const [open, setOpen] = useState(false)
  const [focusDate, setFocusDate] = useState<Date>(selected ?? today) // the day the keyboard is on
  const [viewMonth, setViewMonth] = useState<Date>(addMonths(selected ?? today, 0)) // the month on screen
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const needsFocus = useRef(false) // true after a keyboard move, so the new day button gets the focus
  const dialogId = useId()

  // Close when clicking or tapping anywhere outside
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // If the calendar opens near the bottom of the screen, scroll so all of it is visible
  useEffect(() => {
    if (open) rootRef.current?.querySelector('.datepicker__popup')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])

  // After a keyboard move (or on opening), put the focus on the day button
  useEffect(() => {
    if (open && needsFocus.current) {
      needsFocus.current = false
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${toIso(focusDate)}"]`)?.focus()
    }
  }, [open, focusDate, viewMonth])

  function openPicker() {
    const start = selected ?? today
    setFocusDate(start)
    setViewMonth(addMonths(start, 0))
    needsFocus.current = true
    setOpen(true)
  }

  function closePicker() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function pick(date: Date | null) {
    onChange(date ? toIso(date) : '')
    closePicker()
  }

  // Moves the keyboard to another day, changing the month on screen if needed
  function moveTo(date: Date) {
    needsFocus.current = true
    setFocusDate(date)
    setViewMonth(addMonths(date, 0))
  }

  function handleGridKeyDown(event: KeyboardEvent) {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focusDate, -1),
      ArrowRight: () => addDays(focusDate, 1),
      ArrowUp: () => addDays(focusDate, -7),
      ArrowDown: () => addDays(focusDate, 7),
      Home: () => addDays(focusDate, -((focusDate.getDay() + 6) % 7)), // Monday of this week
      End: () => addDays(focusDate, 6 - ((focusDate.getDay() + 6) % 7)), // Sunday of this week
      PageUp: () => new Date(focusDate.getFullYear(), focusDate.getMonth() - 1, focusDate.getDate()),
      PageDown: () => new Date(focusDate.getFullYear(), focusDate.getMonth() + 1, focusDate.getDate()),
    }
    if (moves[event.key]) {
      event.preventDefault()
      moveTo(moves[event.key]())
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closePicker()
    }
  }

  // The grid: empty cells before the 1st (so day 1 lands under the right weekday), then the days
  const year = viewMonth.getFullYear()
  const month = viewMonth.getMonth()
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1))

  // Only one day is reachable with Tab (the others with the arrows)
  const tabbable = focusDate.getFullYear() === year && focusDate.getMonth() === month ? focusDate : days[0]

  return (
    <div className={`field ${className}`} ref={rootRef}>
      {label && <span className="field__label">{label}</span>}

      <div className="datepicker">
        <button
          ref={triggerRef}
          type="button"
          className={`datepicker__trigger${open ? ' is-open' : ''}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={dialogId}
          aria-label={label ? `${label}: ${selected ? longDate(selected) : t('not set')}` : undefined}
          onClick={() => (open ? setOpen(false) : openPicker())}
        >
          <CalendarDays size={18} />
          <span className={selected ? '' : 'is-placeholder'}>{selected ? shortDate(selected) : placeholder}</span>
        </button>

        {open && (
          <div className="datepicker__popup" role="dialog" aria-label={t('Choose a date')} id={dialogId}>
            <div className="datepicker__head">
              <button type="button" onClick={() => setViewMonth(addMonths(viewMonth, -1))} aria-label={t('Previous month')}>
                <ChevronLeft size={18} />
              </button>
              <strong aria-live="polite">{monthTitle(viewMonth)}</strong>
              <button type="button" onClick={() => setViewMonth(addMonths(viewMonth, 1))} aria-label={t('Next month')}>
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="datepicker__weekdays" aria-hidden="true">
              {WEEKDAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="datepicker__grid" ref={gridRef} onKeyDown={handleGridKeyDown}>
              {Array.from({ length: blanks }, (_, i) => (
                <span key={`blank-${i}`} />
              ))}
              {days.map((date) => {
                const isSelected = selected !== null && sameDay(date, selected)
                const isToday = sameDay(date, today)
                const outOfRange = (max !== undefined && toIso(date) > max) || (min !== undefined && toIso(date) < min)
                return (
                  <button
                    key={date.getDate()}
                    type="button"
                    disabled={outOfRange}
                    data-date={toIso(date)}
                    tabIndex={sameDay(date, tabbable) ? 0 : -1}
                    className={`datepicker__day${isSelected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}`}
                    aria-label={longDate(date)}
                    aria-pressed={isSelected}
                    onClick={() => pick(date)}
                  >
                    {date.getDate()}
                  </button>
                )
              })}
            </div>

            <div className="datepicker__foot">
              <button
                type="button"
                disabled={(max !== undefined && toIso(today) > max) || (min !== undefined && toIso(today) < min)}
                onClick={() => pick(today)}
              >
                {t('Today')}
              </button>
              {value && (
                <button type="button" onClick={() => pick(null)}>
                  {t('Clear')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
