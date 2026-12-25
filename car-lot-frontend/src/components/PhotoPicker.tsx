// Photo section of the "Add car" page. The car doesn't exist yet, so nothing can be uploaded:
// the chosen files wait here (with a local preview) and are uploaded right after the car is saved.
import { ChevronLeft, ChevronRight, ImagePlus, Images, TriangleAlert, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ALLOWED_TYPES, MAX_PHOTOS, MAX_SIZE_MB, checkFiles } from '../utils/photos'
import { t } from '../i18n'
import './PhotoManager.css' // same look as the edit page's photo section

// A file the user picked, not uploaded yet. `preview` is a temporary local address to show it.
export interface PendingPhoto {
  key: string
  file: File
  preview: string
}

let counter = 0 // makes each key unique

interface Props {
  photos: PendingPhoto[]
  onChange: (photos: PendingPhoto[]) => void
  disabled?: boolean // true while the car and its photos are being saved
}

export default function PhotoPicker({ photos, onChange, disabled = false }: Props) {
  const [error, setError] = useState('')
  const freeSlots = MAX_PHOTOS - photos.length

  // Free the memory of the previews when leaving the page
  const latest = useRef(photos)
  useEffect(() => {
    latest.current = photos
  }, [photos])
  useEffect(() => () => latest.current.forEach((photo) => URL.revokeObjectURL(photo.preview)), [])

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = '' // lets the user pick the same file again later
    if (files.length === 0) return

    const problem = checkFiles(files, freeSlots)
    setError(problem ?? '')
    if (problem) return

    const added = files.map((file) => ({
      key: `${Date.now()}-${counter++}`,
      file,
      preview: URL.createObjectURL(file),
    }))
    onChange([...photos, ...added])
  }

  function remove(photo: PendingPhoto) {
    URL.revokeObjectURL(photo.preview)
    onChange(photos.filter((p) => p.key !== photo.key))
    setError('')
  }

  // Moves the photo at `index` one place left (-1) or right (+1)
  function move(index: number, step: -1 | 1) {
    const target = index + step
    if (target < 0 || target >= photos.length) return
    const reordered = [...photos]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    onChange(reordered)
  }

  return (
    <section className="card photos">
      <div className="photos__head">
        <h2 className="card__title">
          <Images size={18} />
          {t('Photos')}
          <span className="photos__optional">{t('Optional')}</span>
        </h2>
        <span>
          {photos.length} / {MAX_PHOTOS}
        </span>
      </div>
      <p className="photos__hint">
        {t('Add them now or later. JPG, PNG or WEBP, up to {{size}} MB each. The first photo is the cover.', { size: MAX_SIZE_MB })}
      </p>

      <div className="photos__grid">
        {photos.map((photo, index) => (
          <div key={photo.key} className="photos__item">
            <img src={photo.preview} alt={t('Photo {{n}}', { n: index + 1 })} />
            {index === 0 && <span className="photos__cover">{t('Cover')}</span>}
            <button
              type="button"
              className="photos__delete"
              onClick={() => remove(photo)}
              disabled={disabled}
              aria-label={t('Remove photo {{n}}', { n: index + 1 })}
            >
              <X size={16} />
            </button>
            {photos.length > 1 && (
              <div className="photos__move">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0 || disabled}
                  aria-label={t('Move photo {{n}} earlier', { n: index + 1 })}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === photos.length - 1 || disabled}
                  aria-label={t('Move photo {{n}} later', { n: index + 1 })}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        ))}

        {freeSlots > 0 && (
          <label className={`photos__add${disabled ? ' is-busy' : ''}`}>
            <input type="file" accept={ALLOWED_TYPES.join(',')} multiple disabled={disabled} onChange={handleFiles} />
            <ImagePlus size={24} />
            <small>{t('Add photos')}</small>
          </label>
        )}
      </div>

      {error && (
        <p className="alert photos__error" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}
    </section>
  )
}
