// A small error line for one block of the dashboard, with a "Try again" button.
// A block that fails must not break the others: each block shows its own error.
import { RefreshCw, TriangleAlert } from 'lucide-react'
import './BlockError.css'
import { t } from '../i18n'

interface Props {
  message: string
  onRetry: () => void
}

export default function BlockError({ message, onRetry }: Props) {
  return (
    <div className="card block-error" role="alert">
      <TriangleAlert size={20} />
      <p>{message}</p>
      <button type="button" className="btn btn--sm" onClick={onRetry}>
        <RefreshCw size={14} />
        {t('Try again')}
      </button>
    </div>
  )
}
