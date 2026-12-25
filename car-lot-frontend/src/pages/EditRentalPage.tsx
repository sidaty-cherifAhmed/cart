// Route /rentals/:id/edit: the "Edit rental" window, on top of the rental's page.
// Only an active rental whose car is still out can change; otherwise the backend refuses, so the window says so.
import { Lock } from 'lucide-react'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { updateRental } from '../api/rentals'
import Modal from '../components/Modal'
import RentalForm from '../components/RentalForm'
import type { RentalOutlet, UpdateRentalRequest } from '../types/rental'
import { rentalToEditValues } from '../utils/rentalForm'
import { t } from '../i18n'

export default function EditRentalPage() {
  const { rental, reload } = useOutletContext<RentalOutlet>()
  const navigate = useNavigate()
  const back = `/rentals/${rental.id}`
  const editable = rental.status === 'ACTIVE' && rental.actualReturnAt === null

  async function handleSubmit(request: UpdateRentalRequest) {
    await updateRental(rental.id, request)
    reload()
    navigate(back)
  }

  return (
    <Modal title={t('Edit rental')} subtitle={`${rental.carName} · ${rental.customerName}`} closeTo={back}>
      {!editable ? (
        <div className="state">
          <span className="state__icon">
            <Lock size={26} />
          </span>
          <h2>{t('This rental can no longer be edited')}</h2>
          <p>{t('Only a rental whose car is still out can change.')}</p>
          <Link to={back} className="btn">
            {t('Back to the rental')}
          </Link>
        </div>
      ) : (
        <RentalForm mode="edit" rental={rental} initial={rentalToEditValues(rental)} submitLabel="Save changes" cancelTo={back} onSubmit={handleSubmit} />
      )}
    </Modal>
  )
}
