// A popup window for the add / edit forms (like a Bootstrap modal): dimmed page behind, title bar with an X,
// body that scrolls. It uses the browser's <dialog>, so focus stays inside and Esc closes it.
// It always closes by going to `closeTo` (the list or the details page under it), so the address bar,
// the back button and a page refresh all keep working.
// Clicking the dark area does NOT close it: a long form must not be lost by a slip of the mouse.
import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import './Modal.css'
import { t } from '../i18n'

interface Props {
  title: string
  subtitle?: string
  closeTo: string
  size?: 'md' | 'lg' // md = 600px (short forms), lg = 820px (the car form)
  children: ReactNode
}

export default function Modal({ title, subtitle, closeTo, size = 'md', children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const navigate = useNavigate()

  // Open as a modal as soon as it appears
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    // On a computer, start typing right away. On a phone that would pop the keyboard up before you see the form.
    if (!window.matchMedia('(pointer: coarse)').matches) {
      dialog.querySelector<HTMLElement>('.modal__body input:not([type=file]), .modal__body textarea')?.focus()
    }
  }, [])

  const close = () => navigate(closeTo)

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal--${size}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault() // we close it ourselves, by leaving the address
        close()
      }}
    >
      <header className="modal__head">
        <div>
          <h2 id={titleId}>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" className="modal__x" onClick={close} aria-label={t('Close')}>
          <X size={20} />
        </button>
      </header>
      <div className="modal__body">{children}</div>
    </dialog>
  )
}
