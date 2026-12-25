// A row of mutually exclusive buttons (like radio buttons, but nicer).
// variant "pills": a connected control (view switch, purpose). variant "chips": separate pills that scroll sideways.
import type { LucideIcon } from 'lucide-react'
import './Segmented.css'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

interface Props<T extends string> {
  value: T
  onChange: (value: T) => void
  options: SegmentOption<T>[]
  ariaLabel: string
  variant?: 'pills' | 'chips'
  iconOnly?: boolean // show only the icons (the label stays for screen readers)
  className?: string
}

export default function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  variant = 'pills',
  iconOnly = false,
  className = '',
}: Props<T>) {
  return (
    <div className={`seg seg--${variant} ${className}`} role="radiogroup" aria-label={ariaLabel}>
      {options.map(({ value: optionValue, label, icon: Icon }) => (
        <button
          key={optionValue}
          type="button"
          role="radio"
          aria-checked={optionValue === value}
          aria-label={iconOnly ? label : undefined}
          title={iconOnly ? label : undefined}
          className="seg__item"
          onClick={() => onChange(optionValue)}
        >
          {Icon && <Icon size={17} />}
          {!iconOnly && <span>{label}</span>}
        </button>
      ))}
    </div>
  )
}
