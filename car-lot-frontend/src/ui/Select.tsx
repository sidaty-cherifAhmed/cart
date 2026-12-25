// A custom dropdown (the browser's own <select> list can't be styled).
// Works with mouse, touch and keyboard: Enter/Space/arrows open it, arrows move, Enter picks, Esc closes.
import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import './Select.css'

export interface Option<T extends string> {
  value: T
  label: string
  short?: string // shorter text for the closed button, when space is tight (phones)
}

interface Props<T extends string> {
  value: T
  onChange: (value: T) => void
  options: Option<T>[]
  label?: string // shown above the dropdown (optional)
  icon?: LucideIcon // shown inside the button, on the left
  ariaLabel?: string // needed when there is no visible label
  className?: string
}

export default function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  icon: Icon,
  ariaLabel,
  className = '',
}: Props<T>) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0) // the option highlighted with the keyboard
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const selected = options[selectedIndex]

  // Close when clicking or tapping anywhere outside
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // If the list opens near the bottom of the screen, scroll so all of it is visible
  useEffect(() => {
    if (open) rootRef.current?.querySelector('.select__menu')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])

  function openMenu() {
    setActive(selectedIndex) // start on the current choice
    setOpen(true)
  }

  function choose(index: number) {
    onChange(options[index].value)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openMenu()
      }
      return
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((i) => Math.min(i + 1, options.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((i) => Math.max(i - 1, 0))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(active)
        break
      case 'Escape':
        event.preventDefault() // closes only this list, not a window (modal) around it
        setOpen(false)
        break
      case 'Tab':
        setOpen(false)
        break
    }
  }

  return (
    <div className={`field ${className}`} ref={rootRef}>
      {label && <span className="field__label">{label}</span>}

      <div className="select">
        <button
          type="button"
          className={`select__trigger${Icon ? ' has-icon' : ''}${open ? ' is-open' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          aria-label={ariaLabel ?? label}
          onClick={() => (open ? setOpen(false) : openMenu())}
          onKeyDown={handleKeyDown}
        >
          {Icon && <Icon size={18} className="select__icon" />}
          <span className="select__value">
            {selected?.short ? (
              <>
                <span className="select__short">{selected.short}</span>
                <span className="select__full">{selected.label}</span>
              </>
            ) : (
              selected?.label
            )}
          </span>
          <ChevronDown size={18} className="select__chevron" />
        </button>

        {open && (
          <ul className="select__menu" role="listbox" id={listId}>
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                className={`select__option${index === active ? ' is-active' : ''}`}
                onPointerEnter={() => setActive(index)}
                onClick={() => choose(index)}
              >
                <span>{option.label}</span>
                {option.value === value && <Check size={16} />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
