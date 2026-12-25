// A labeled text field with an optional icon on the left and a unit (km, MRU...) on the right.
// Usage: <Input label="Mileage" icon={Gauge} suffix="km" type="number" value=... onChange=... />
import type { LucideIcon } from 'lucide-react'
import type { InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  icon?: LucideIcon
  suffix?: string
  hint?: string
}

export default function Input({ label, icon: Icon, suffix, hint, className = '', ...inputProps }: Props) {
  return (
    <label className={`field ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <span className={`input${Icon ? ' input--icon' : ''}${suffix ? ' input--suffix' : ''}`}>
        {Icon && <Icon size={18} />}
        <input {...inputProps} />
        {suffix && <span className="input__suffix">{suffix}</span>}
      </span>
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

// Same look, for several lines of text
export function Textarea({
  label,
  className = '',
  ...props
}: { label?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={`field ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <span className="input">
        <textarea {...props} />
      </span>
    </label>
  )
}
