// The action buttons of a rental's page. They follow the stage of the rental:
//  - car is out (or late):   Edit, Return the car, Cancel
//  - car is back, not paid:  Close (switched off, with the amount that is still missing)
//  - car is back, paid:      Close
//  - closed or cancelled:    nothing
// A button that the backend would refuse is switched off, with the reason under it.
// (The backend still checks everything: these hints only save a round trip.)
import { Ban, CheckCheck, CornerDownLeft, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { cancelRental, closeRental } from '../api/rentals'
import type { Rental } from '../types/rental'
import { money } from '../utils/expense'
import { rentalStage } from '../utils/rental'
import ConfirmDialog from './ConfirmDialog'
import './RentalActions.css'
import { t } from '../i18n'

interface Props {
  rental: Rental
  onChanged: () => void // the page asks the rental again
}

export default function RentalActions({ rental, onChanged }: Props) {
  const [confirming, setConfirming] = useState<'close' | 'cancel' | null>(null)
  const [needsMaintenance, setNeedsMaintenance] = useState(false)

  const stage = rentalStage(rental)
  if (stage === 'closed' || stage === 'cancelled') return null

  const carIsOut = stage === 'out' || stage === 'overdue'
  const remaining = rental.remainingAmount ?? 0

  async function confirm() {
    // if it fails, the dialog shows the backend's reason
    if (confirming === 'close') await closeRental(rental.id, needsMaintenance)
    else await cancelRental(rental.id)
    setConfirming(null)
    setNeedsMaintenance(false)
    onChanged()
  }

  return (
    <div className="rental-actions">
      <div className="rental-actions__row">
        {carIsOut ? (
          <>
            <Link to={`/rentals/${rental.id}/edit`} className="btn">
              <Pencil size={16} />
              {t('Edit')}
            </Link>
            <Link to={`/rentals/${rental.id}/return`} className="btn btn--primary">
              <CornerDownLeft size={16} />
              {t('Return the car')}
            </Link>
            <button type="button" className="btn btn--danger" onClick={() => setConfirming('cancel')}>
              <Ban size={16} />
              {t('Cancel rental')}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn--primary" disabled={remaining > 0} onClick={() => setConfirming('close')}>
            <CheckCheck size={16} />
            {t('Close rental')}
          </button>
        )}
      </div>

      {stage === 'topay' && (
        <p className="rental-actions__hint">{t('The rental can be closed when it is fully paid. Still to pay: {{amount}}.', { amount: money(remaining) })}</p>
      )}

      {confirming === 'close' && (
        <ConfirmDialog
          title={t('Close this rental?')}
          message={t('{{car}} is released and the rental is finished. A closed rental cannot be changed.', { car: rental.carName })}
          confirmLabel={t('Close rental')}
          icon={CheckCheck}
          tone="neutral"
          onConfirm={confirm}
          onCancel={() => {
            setConfirming(null)
            setNeedsMaintenance(false)
          }}
        >
          {/* Where does the car go now? Most of the time it is simply available again */}
          <label className="rental-actions__check">
            <input type="checkbox" checked={needsMaintenance} onChange={(e) => setNeedsMaintenance(e.target.checked)} />
            <span>
              {t('The car needs maintenance')}
              <small>{t('It goes to “Maintenance” instead of “Available”.')}</small>
            </span>
          </label>
        </ConfirmDialog>
      )}

      {confirming === 'cancel' && (
        <ConfirmDialog
          title={t('Cancel this rental?')}
          message={t('The rental is cancelled and {{car}} is available again. Use this when the customer never took the car, or the rental was opened by mistake. This cannot be undone.', { car: rental.carName })}
          confirmLabel={t('Cancel rental')}
          icon={Ban}
          onConfirm={confirm}
          onCancel={() => setConfirming(null)}
        />
      )}
    </div>
  )
}
