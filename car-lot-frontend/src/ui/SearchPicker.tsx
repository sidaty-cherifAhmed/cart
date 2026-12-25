// A dropdown to choose ONE record (a car, a customer...) with a search box on top. A shop can have hundreds of
// cars and customers, so a plain list won't do: it asks the server while you type.
// CarPicker and CustomerPicker are thin wrappers around this; they only say WHAT to search and how to print it.
// Keyboard: Enter/Space/arrows open it, type to search, arrows move, Enter picks, Esc closes.
import { Check, ChevronDown, LoaderCircle, Search, X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import './Select.css'
import './SearchPicker.css'
import { t } from '../i18n'

interface Props<T extends { id: number }> {
  value: T | null
  onChange: (item: T | null) => void
  // Asks the server for the items matching the text ('' = the newest ones). Must keep the same identity between
  // renders (useCallback), or the list would be asked again on every render.
  load: (text: string) => Promise<T[]>
  icon: LucideIcon
  title: (item: T) => string // the first line, in the list and on the closed button
  detail: (item: T) => string // the second line, in the list
  tag?: (item: T) => string | null // small grey text after the title on the closed button
  label?: string
  ariaLabel?: string
  placeholder: string
  searchPlaceholder: string
  noneFound: string // "No car found."
  clearLabel?: string // aria-label of the X
  clearable?: boolean // show a small X to go back to "nothing chosen"
  className?: string
}

export default function SearchPicker<T extends { id: number }>({
  value,
  onChange,
  load,
  icon: Icon,
  title,
  detail,
  tag,
  label,
  ariaLabel,
  placeholder,
  searchPlaceholder,
  noneFound,
  clearLabel = t('Clear'),
  clearable = false,
  className = '',
}: Props<T>) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const [results, setResults] = useState<{ q: string; items: T[]; error: boolean } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listId = useId()

  const q = useDebounce(text.trim(), 250)
  const loading = open && results?.q !== q
  const items = results?.items ?? []

  // Ask the server whenever the (debounced) text changes while the list is open
  useEffect(() => {
    if (!open) return
    let ignore = false
    load(q)
      .then((found) => !ignore && setResults({ q, items: found, error: false }))
      .catch(() => !ignore && setResults({ q, items: [], error: true }))
    return () => {
      ignore = true
    }
  }, [open, q, load])

  // Close when clicking or tapping anywhere outside
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // Make sure the whole list is visible, and start typing right away (not on a phone: the keyboard would hide the list)
  useEffect(() => {
    if (!open) return
    rootRef.current?.querySelector('.spick__menu')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    if (!window.matchMedia('(pointer: coarse)').matches) searchRef.current?.focus()
  }, [open])

  function openMenu() {
    setText('')
    setActive(0)
    setOpen(true)
  }

  function pick(item: T) {
    onChange(item)
    setOpen(false)
  }

  function handleTriggerKey(event: KeyboardEvent) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openMenu()
    }
  }

  function handleSearchKey(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((i) => Math.min(i + 1, items.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((i) => Math.max(i - 1, 0))
        break
      case 'Enter':
        event.preventDefault() // do not submit the form
        if (items[active]) pick(items[active])
        break
      case 'Escape':
        event.preventDefault() // closes only this list, not the window around it
        setOpen(false)
        break
      case 'Tab':
        setOpen(false)
        break
    }
  }

  const valueTag = value && tag ? tag(value) : null

  return (
    <div className={`field ${className}`} ref={rootRef}>
      {label && <span className="field__label">{label}</span>}

      <div className="select">
        <button
          type="button"
          className={`select__trigger has-icon${open ? ' is-open' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={ariaLabel ?? label}
          onClick={() => (open ? setOpen(false) : openMenu())}
          onKeyDown={handleTriggerKey}
        >
          <Icon size={18} className="select__icon" />
          <span className={`select__value${value ? '' : ' is-placeholder'}`}>
            {value ? (
              <>
                {title(value)}
                {valueTag && <small className="spick__plate">{valueTag}</small>}
              </>
            ) : (
              placeholder
            )}
          </span>
          {!(clearable && value) && <ChevronDown size={18} className="select__chevron" />}
        </button>

        {/* A sibling of the trigger (a button cannot hold another button) */}
        {clearable && value && (
          <button type="button" className="spick__clear" aria-label={clearLabel} onClick={() => onChange(null)}>
            <X size={16} />
          </button>
        )}

        {open && (
          <div className="select__menu spick__menu">
            <label className="spick__search">
              <Search size={16} />
              <input
                ref={searchRef}
                type="search"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setActive(0)
                }}
                onKeyDown={handleSearchKey}
              />
              {loading && <LoaderCircle size={16} className="spick__spin" />}
            </label>

            <ul className="spick__list" role="listbox" id={listId}>
              {items.map((item, index) => (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={item.id === value?.id}
                  className={`select__option${index === active ? ' is-active' : ''}`}
                  onPointerEnter={() => setActive(index)}
                  onClick={() => pick(item)}
                >
                  <span className="spick__item">
                    <strong>{title(item)}</strong>
                    <small>{detail(item)}</small>
                  </span>
                  {item.id === value?.id && <Check size={16} />}
                </li>
              ))}
              {!loading && results?.error && <li className="spick__note">{t('Could not load the list. Try again.')}</li>}
              {!loading && !results?.error && results && items.length === 0 && <li className="spick__note">{noneFound}</li>}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
