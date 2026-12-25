// A big photo with previous / next arrows, a counter, and a strip of thumbnails.
// Works with the arrow keys too (click the photo first), and swiping the thumbnail strip on phones.
import { CarFront, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import type { CarPhoto } from '../types/car'
import { photoUrl } from '../utils/car'
import './PhotoGallery.css'
import { t } from '../i18n'

export default function PhotoGallery({ photos, alt }: { photos: CarPhoto[]; alt: string }) {
  const [selected, setSelected] = useState(0)

  if (photos.length === 0) {
    return (
      <div className="gallery__main gallery__empty">
        <CarFront size={56} strokeWidth={1.2} />
        <p>{t('No photos yet')}</p>
      </div>
    )
  }

  // Keep the index valid even if photos were removed since
  const index = Math.min(selected, photos.length - 1)
  const current = photos[index]

  // Wrap around: after the last photo comes the first
  function go(step: number) {
    setSelected((index + step + photos.length) % photos.length)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') go(-1)
    if (event.key === 'ArrowRight') go(1)
  }

  return (
    <div className="gallery">
      <div className="gallery__main" tabIndex={0} onKeyDown={handleKeyDown} aria-label={t('Photo gallery')}>
        <img src={photoUrl(current.url)} alt={alt} />

        {photos.length > 1 && (
          <>
            <button type="button" className="gallery__arrow gallery__arrow--prev" onClick={() => go(-1)} aria-label={t('Previous photo')}>
              <ChevronLeft size={22} />
            </button>
            <button type="button" className="gallery__arrow gallery__arrow--next" onClick={() => go(1)} aria-label={t('Next photo')}>
              <ChevronRight size={22} />
            </button>
            <span className="gallery__counter">
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="gallery__thumbs">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              className={i === index ? 'is-active' : ''}
              onClick={() => setSelected(i)}
              aria-label={t('Show photo {{n}}', { n: i + 1 })}
              aria-current={i === index}
            >
              <img src={photoUrl(photo.url)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
