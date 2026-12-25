// A time of day as two small boxes, hour and minute (the browser's own <input type="time"> can't be styled).
// The value is text in the format "14:30" (what the form needs), or "" when empty.
// Keyboard: type the numbers, or press the up and down arrows to change the number under the cursor.
import { Clock } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import './TimePicker.css'
import { t } from '../i18n'

interface Props {
  value: string
  onChange: (value: string) => void
  label?: string
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

// "14:30" -> [14, 30]; anything else -> null
function parse(value: string): [number, number] | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  return match ? [Number(match[1]), Number(match[2])] : null
}

export default function TimePicker({ value, onChange, label, className = '' }: Props) {
  const parsed = parse(value)
  // What is typed in each box, kept as text so a half-typed number ("1") is not rewritten under the cursor
  const [typed, setTyped] = useState<{ source: string; hour: string; minute: string } | null>(null)
  // If the value was changed from outside (another day picked, a reset...), forget what was typed
  const current = typed && typed.source === value ? typed : null
  const hour = current ? current.hour : parsed ? pad(parsed[0]) : ''
  const minute = current ? current.minute : parsed ? pad(parsed[1]) : ''

  function commit(h: string, m: string) {
    const hh = Number(h)
    const mm = Number(m)
    const valid = h !== '' && m !== '' && Number.isInteger(hh) && Number.isInteger(mm) && hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59
    const next = valid ? `${pad(hh)}:${pad(mm)}` : ''
    setTyped({ source: next, hour: h, minute: m })
    onChange(next)
  }

  function type(part: 'hour' | 'minute', text: string) {
    const digits = text.replace(/\D/g, '').slice(0, 2)
    if (part === 'hour') commit(digits, minute)
    else commit(hour, digits)
  }

  // Up and down arrows add or remove one (hour) or five (minutes), going round at the ends
  function step(part: 'hour' | 'minute', event: KeyboardEvent) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const dir = event.key === 'ArrowUp' ? 1 : -1
    const [h, m] = parsed ?? [0, 0]
    if (part === 'hour') commit(pad((h + dir + 24) % 24), pad(m))
    else commit(pad(h), pad((m + dir * 5 + 60) % 60))
  }

  // Leaving a box: show a clean "07" instead of "7"
  function tidy() {
    const next = parse(value)
    if (next) setTyped({ source: value, hour: pad(next[0]), minute: pad(next[1]) })
  }

  return (
    <div className={`field ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <div className="timepicker" role="group" aria-label={label ?? t('Time')}>
        <Clock size={18} />
        <input
          inputMode="numeric"
          placeholder="HH"
          aria-label={t('Hour')}
          autoComplete="off"
          value={hour}
          onChange={(e) => type('hour', e.target.value)}
          onKeyDown={(e) => step('hour', e)}
          onBlur={tidy}
        />
        <span aria-hidden="true">:</span>
        <input
          inputMode="numeric"
          placeholder="MM"
          aria-label={t('Minute')}
          autoComplete="off"
          value={minute}
          onChange={(e) => type('minute', e.target.value)}
          onKeyDown={(e) => step('minute', e)}
          onBlur={tidy}
        />
      </div>
    </div>
  )
}
