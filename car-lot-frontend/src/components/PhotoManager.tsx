// Photo section of the edit page: shows the car's photos and lets you add more.
// Photos are saved right away (they don't wait for the "Save changes" button).
// The arrows move a photo; moving one to the first place makes it the cover.
import { ChevronLeft, ChevronRight, ImagePlus, Images, TriangleAlert, X } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { deleteCarPhoto, reorderCarPhotos, uploadCarPhoto } from '../api/cars'
import { ApiError } from '../api/client'
import type { CarPhoto } from '../types/car'
import { photoUrl } from '../utils/car'
import { ALLOWED_TYPES, MAX_PHOTOS, MAX_SIZE_MB, checkFiles } from '../utils/photos'
import ConfirmDialog from './ConfirmDialog'
import './PhotoManager.css'
import { t } from '../i18n'

interface Props {
  carId: number
  photos: CarPhoto[]
  onChange: (photos: CarPhoto[]) => void
}

export default function PhotoManager({ carId, photos, onChange }: Props) {
  const [progress, setProgress] = useState('') // e.g. "Uploading 2 of 3…", empty when idle
  const [error, setError] = useState('')
  const [photoToDelete, setPhotoToDelete] = useState<CarPhoto | null>(null) // set = confirm popup is open
  const [reordering, setReordering] = useState(false)
  const uploading = progress !== ''
  const freeSlots = MAX_PHOTOS - photos.length

  // Moves the photo at `index` one place left (-1) or right (+1)
  async function move(index: number, step: -1 | 1) {
    const target = index + step
    if (target < 0 || target >= photos.length) return

    const previous = photos
    const reordered = [...photos]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]] // swap the two

    setError('')
    setReordering(true)
    onChange(reordered) // show the new order immediately, the server confirms below
    try {
      onChange(await reorderCarPhotos(carId, reordered.map((photo) => photo.id)))
    } catch (e) {
      onChange(previous) // the server refused: put things back
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      setReordering(false)
    }
  }

  async function confirmDelete() {
    if (!photoToDelete) return
    await deleteCarPhoto(carId, photoToDelete.id) // if it fails, the popup shows the reason
    // Same renumbering the backend does: the list order is the sort order
    onChange(
      photos
        .filter((photo) => photo.id !== photoToDelete.id)
        .map((photo, index) => ({ ...photo, sortOrder: index })),
    )
    setPhotoToDelete(null)
  }

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = '' // lets the user pick the same file again later
    if (files.length === 0) return

    setError('')

    // Check everything here first: faster feedback than waiting for the server to refuse
    const problem = checkFiles(files, freeSlots)
    if (problem) {
      setError(problem)
      return
    }

    // Upload one by one, so they keep the order they were chosen in
    let current = photos
    try {
      for (const [index, file] of files.entries()) {
        setProgress(t('Uploading {{n}} of {{total}}…', { n: index + 1, total: files.length }))
        const photo = await uploadCarPhoto(carId, file)
        current = [...current, photo]
        onChange(current) // show each photo as soon as it is saved
      }
    } catch (e) {
      // Photos uploaded before the failure are already shown and saved
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      setProgress('')
    }
  }

  return (
    <section className="card photos">
      <div className="photos__head">
        <h2 className="card__title">
          <Images size={18} />
          {t('Photos')}
        </h2>
        <span>
          {photos.length} / {MAX_PHOTOS}
        </span>
      </div>
      <p className="photos__hint">{t('JPG, PNG or WEBP, up to {{size}} MB each. The first photo is the cover.', { size: MAX_SIZE_MB })}</p>

      <div className="photos__grid">
        {photos.map((photo, index) => (
          <div key={photo.id} className="photos__item">
            <img src={photoUrl(photo.url)} alt={t('Photo {{n}}', { n: index + 1 })} loading="lazy" />
            {index === 0 && <span className="photos__cover">{t('Cover')}</span>}
            <button
              type="button"
              className="photos__delete"
              onClick={() => setPhotoToDelete(photo)}
              aria-label={t('Delete photo {{n}}', { n: index + 1 })}
            >
              <X size={16} />
            </button>
            {photos.length > 1 && (
              <div className="photos__move">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0 || reordering || uploading}
                  aria-label={t('Move photo {{n}} earlier', { n: index + 1 })}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === photos.length - 1 || reordering || uploading}
                  aria-label={t('Move photo {{n}} later', { n: index + 1 })}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        ))}

        {freeSlots > 0 && (
          // The label is the big "+" tile; the real file input inside it is hidden
          <label className={`photos__add${uploading ? ' is-busy' : ''}`}>
            <input
              type="file"
              accept={ALLOWED_TYPES.join(',')}
              multiple
              disabled={uploading}
              onChange={handleFiles}
            />
            <ImagePlus size={24} />
            <small>{uploading ? progress : t('Add photos')}</small>
          </label>
        )}
      </div>

      {error && (
        <p className="alert photos__error" role="alert">
          <TriangleAlert size={18} />
          {error}
        </p>
      )}

      {photoToDelete && (
        <ConfirmDialog
          title={t('Delete this photo?')}
          message={t('The photo will be permanently removed. If it is the cover, the next photo becomes the cover.')}
          confirmLabel={t('Delete')}
          onConfirm={confirmDelete}
          onCancel={() => setPhotoToDelete(null)}
        />
      )}
    </section>
  )
}
