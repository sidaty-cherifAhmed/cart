// A day and a time of day, side by side: the calendar (DatePicker) and the hour/minute boxes (TimePicker).
// The value is text in the format "2026-11-23T14:30" (what the backend takes, plus ":00"), or "" when empty.
import DatePicker from './DatePicker'
import TimePicker from './TimePicker'
import './DateTimeField.css'
import { t } from '../i18n'

interface Props {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  min?: string // the first day that can be chosen ("2026-11-29")
  max?: string // the last day that can be chosen
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

// The time now as "14:30", used when a day is picked and no time was chosen yet
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function DateTimeField({ value, onChange, label, placeholder, min, max, className = '' }: Props) {
  const [day = '', time = ''] = value.split('T')

  return (
    <div className={`field ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <div className="datetime">
        <DatePicker
          placeholder={placeholder}
          min={min}
          max={max}
          value={day}
          // picking a day keeps the time; clearing the day clears everything
          onChange={(nextDay) => onChange(nextDay ? `${nextDay}T${time || nowTime()}` : '')}
        />
        <TimePicker
          label={t('Time')}
          value={time}
          onChange={(nextTime) => {
            // a time without a day means nothing yet: wait for the day
            if (day) onChange(nextTime ? `${day}T${nextTime}` : day)
          }}
        />
      </div>
    </div>
  )
}
