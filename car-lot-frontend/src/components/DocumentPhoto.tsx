// One private document photo (ID or license) of a customer: view it, upload it, replace it, delete it.
// The photo is NOT downloaded until the user asks ("Show photo"): it is sensitive, so it should not
// appear on screen by accident (someone looking over the shoulder, a screen share...). It lives only in
// memory and disappears when hidden or when the page is left.
import { Eye, EyeOff, Expand, ImageOff, Trash2, TriangleAlert, Upload, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { deleteCustomerDocument, getCustomerDocument, uploadCustomerDocument } from '../api/customers'
import { ApiError } from '../api/client'
import type { Customer, DocumentType } from '../types/customer'
import { ALLOWED_TYPES, checkFiles } from '../utils/photos'
import ConfirmDialog from './ConfirmDialog'
import './DocumentPhoto.css'
import { t } from '../i18n'

interface Props {
  customer: Customer
  type: DocumentType
  label: string // "ID photo"
  onUpdated: (customer: Customer) => void // gives the page the updated customer (the "on file" flags changed)
}

export default function DocumentPhoto({ customer, type, label, onUpdated }: Props) {
  const onFile = type === 'id' ? customer.hasIdPhoto : customer.hasLicensePhoto // the record says a photo exists

  const [url, setUrl] = useState<string | null>(null) // temporary address of the image shown on screen
  const [loading, setLoading] = useState(false) // downloading to show
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [zoomed, setZoomed] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  // Lets a download / upload ignore its result if the user left the page meanwhile
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // Free the image from memory when it is hidden or replaced, and when leaving the page
  useEffect(() => {
    if (!url) return
    return () => URL.revokeObjectURL(url)
  }, [url])

  async function show() {
    setLoading(true)
    setError('')
    try {
      const blob = await getCustomerDocument(customer.id, type)
      if (alive.current) setUrl(URL.createObjectURL(blob))
    } catch (e) {
      if (alive.current) setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      if (alive.current) setLoading(false)
    }
  }

  function hide() {
    setUrl(null)
    setZoomed(false)
  }

  // Picking a file uploads it right away (new photo, or replacing the old one)
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the user pick the same file again later
    if (!file) return

    // Same limits as the backend, checked first for a faster answer
    const problem = checkFiles([file], 1)
    if (problem) {
      setError(problem)
      return
    }

    setUploading(true)
    setError('')
    try {
      const updated = await uploadCustomerDocument(customer.id, type, file)
      if (!alive.current) return
      // We already have the file, so show it from here: no need to download it again, and the user
      // sees right away what was saved.
      setUrl(URL.createObjectURL(file))
      onUpdated(updated)
    } catch (e) {
      if (alive.current) setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      if (alive.current) setUploading(false)
    }
  }

  async function confirmDelete() {
    await deleteCustomerDocument(customer.id, type) // if it fails, the popup shows the reason
    hide()
    onUpdated({ ...customer, [type === 'id' ? 'hasIdPhoto' : 'hasLicensePhoto']: false })
    setConfirmingDelete(false)
  }

  // The hidden file input lives inside this label, so the label can look like a button
  const picker = (text: string, className: string) => (
    <label className={`${className}${uploading ? ' is-busy' : ''}`}>
      <input type="file" accept={ALLOWED_TYPES.join(',')} disabled={uploading} onChange={handleFile} />
      <Upload size={16} />
      {uploading ? t('Uploading…') : text}
    </label>
  )

  return (
    <div className="doc">
      <div className="doc__head">
        <span>{label}</span>
        <span className={`doc__chip${onFile ? ' is-on' : ''}`}>{onFile ? t('On file') : t('Missing')}</span>
      </div>

      {/* No photo yet: one big invitation to upload */}
      {!onFile && (
        <>
          <div className="doc__empty">
            <ImageOff size={20} />
            {t('No photo uploaded')}
          </div>
          {picker(t('Upload photo'), 'btn doc__upload')}
        </>
      )}

      {onFile && !url && (
        <button type="button" className="doc__show" onClick={show} disabled={loading}>
          <Eye size={18} />
          {loading ? t('Loading…') : t('Show photo')}
        </button>
      )}

      {url && (
        <button type="button" className="doc__image" onClick={() => setZoomed(true)} aria-label={`${t('Enlarge')} ${label}`}>
          <img src={url} alt={label} />
          <span>
            <Expand size={16} />
            {t('Enlarge')}
          </span>
        </button>
      )}

      {onFile && (
        <div className="doc__actions">
          {url && (
            <button type="button" className="btn btn--sm" onClick={hide}>
              <EyeOff size={16} />
              {t('Hide')}
            </button>
          )}
          {picker(t('Replace'), 'btn btn--sm doc__file')}
          <button type="button" className="btn btn--sm btn--danger" onClick={() => setConfirmingDelete(true)} disabled={uploading}>
            <Trash2 size={16} />
            {t('Delete')}
          </button>
        </div>
      )}

      {error && (
        <p className="alert" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}

      {zoomed && url && <Zoom src={url} alt={label} onClose={() => setZoomed(false)} />}

      {confirmingDelete && (
        <ConfirmDialog
          title={t('Delete this photo?')}
          message={t('The {{document}} of {{name}} will be permanently removed from the server. You can upload another one afterwards.', { document: label, name: customer.fullName })}
          confirmLabel={t('Delete')}
          onConfirm={confirmDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  )
}

// The photo full size in a popup, to read the small print. Uses the browser's <dialog>: Esc closes it.
function Zoom({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="doc-zoom"
      onCancel={onClose}
      onClick={(e) => e.target === ref.current && onClose()} // click on the dark area
    >
      <button type="button" className="doc-zoom__close" onClick={onClose} aria-label={t('Close')}>
        <X size={20} />
      </button>
      <img src={src} alt={alt} />
    </dialog>
  )
}
