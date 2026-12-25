// "Showing 1-12 of 40" with previous / next buttons. `page` is zero-based, like the backend.
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './Pagination.css'
import { t } from '../i18n'

interface Props {
  page: number
  size: number
  totalElements: number
  totalPages: number
  onPage: (page: number) => void
}

export default function Pagination({ page, size, totalElements, totalPages, onPage }: Props) {
  if (totalPages <= 1) return null

  const from = page * size + 1
  const to = Math.min((page + 1) * size, totalElements)

  return (
    <nav className="pager" aria-label={t('Pages')}>
      <p>
        {t('Showing')} <strong>{from}–{to}</strong> {t('of')} <strong>{totalElements}</strong>
      </p>
      <div className="pager__buttons">
        <button type="button" className="btn btn--icon" disabled={page === 0} onClick={() => onPage(page - 1)} aria-label={t('Previous page')}>
          <ChevronLeft size={18} />
        </button>
        <span>
          {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          className="btn btn--icon"
          disabled={page >= totalPages - 1}
          onClick={() => onPage(page + 1)}
          aria-label={t('Next page')}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  )
}
