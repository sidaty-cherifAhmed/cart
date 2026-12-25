// A "Are you sure?" popup. Show it by rendering it; hide it by not rendering it.
// It uses the browser's built-in <dialog>: focus stays inside, Esc closes it.
import { Trash2, TriangleAlert, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ApiError } from '../api/client'
import './ConfirmDialog.css'
import { t } from '../i18n'

interface Props {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => Promise<void> // if it throws, the message is shown inside the popup
  onCancel: () => void
  icon?: LucideIcon // default: the trash can
  tone?: 'danger' | 'neutral' // danger = red (delete, blacklist), neutral = yellow button (undoing something)
  children?: ReactNode // extra content between the message and the buttons, e.g. a "reason" field
  confirmDisabled?: boolean // keeps the confirm button off until the extra content is valid
}

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  icon: Icon = Trash2,
  tone = 'danger',
  children,
  confirmDisabled = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Open as a modal (dimmed page behind) as soon as it appears
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function handleConfirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
      // On success the parent closes us (or leaves the page), nothing to do here
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={`confirm confirm--${tone}`}
      onCancel={onCancel} // Esc key
      onClick={(e) => e.target === dialogRef.current && onCancel()} // click on the dark area
    >
      <span className="confirm__icon">
        <Icon size={22} />
      </span>
      <h2>{title}</h2>
      <p>{message}</p>

      {children && <div className="confirm__body">{children}</div>}

      {error && (
        <p className="alert" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}

      <div className="confirm__buttons">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          {t('Cancel')}
        </button>
        <button
          type="button"
          className={tone === 'danger' ? 'btn confirm__danger' : 'btn btn--primary'}
          onClick={handleConfirm}
          disabled={busy || confirmDisabled}
        >
          {busy ? t('Please wait…') : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
