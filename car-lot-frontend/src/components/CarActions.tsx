// The action buttons of the details page: edit, move between Available / Maintenance, delete.
import { CircleCheck, Pencil, Trash2, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { deleteCar, updateCarStatus } from '../api/cars'
import { ApiError } from '../api/client'
import type { Car } from '../types/car'
import ConfirmDialog from './ConfirmDialog'
import './CarActions.css'
import { t } from '../i18n'

interface Props {
  car: Car
  onUpdated: (car: Car) => void // gives the page the updated car so it refreshes
}

export default function CarActions({ car, onUpdated }: Props) {
  const navigate = useNavigate()
  const [changing, setChanging] = useState(false)
  const [error, setError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  // The backend only allows a manual change between these two. For RESERVED, RENTED and SOLD
  // the status is managed by sales and rentals, so we show no button.
  const canChangeStatus = car.status === 'AVAILABLE' || car.status === 'MAINTENANCE'
  const nextStatus = car.status === 'AVAILABLE' ? 'MAINTENANCE' : 'AVAILABLE'

  async function changeStatus() {
    setChanging(true)
    setError('')
    try {
      onUpdated(await updateCarStatus(car.id, nextStatus))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t('Something went wrong'))
    } finally {
      setChanging(false)
    }
  }

  async function confirmDelete() {
    await deleteCar(car.id) // if it fails, the dialog shows the reason (e.g. "has sales or rentals")
    navigate('/cars', { replace: true })
  }

  return (
    <div className="car-actions">
      <div className="car-actions__row">
        <Link to={`/cars/${car.id}/edit`} className="btn">
          <Pencil size={16} />
          {t('Edit')}
        </Link>

        {canChangeStatus && (
          <button type="button" className="btn" onClick={changeStatus} disabled={changing}>
            {car.status === 'AVAILABLE' ? <Wrench size={16} /> : <CircleCheck size={16} />}
            {changing ? t('Updating…') : car.status === 'AVAILABLE' ? t('Send to maintenance') : t('Mark available')}
          </button>
        )}

        <button type="button" className="btn btn--danger" onClick={() => setConfirmingDelete(true)}>
          <Trash2 size={16} />
          {t('Delete')}
        </button>
      </div>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {confirmingDelete && (
        <ConfirmDialog
          title={t('Delete this car?')}
          message={t('{{name}} and its photos will be permanently removed. This cannot be undone.', { name: `${car.brand} ${car.model}` })}
          confirmLabel={t('Delete')}
          onConfirm={confirmDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  )
}
