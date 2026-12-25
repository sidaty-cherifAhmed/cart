// Route /rentals/:id/return: the "Return the car" window, on top of the rental's page.
// Saving it makes the server count the days and save the total; after that the customer can pay.
import { Lock } from 'lucide-react'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { returnRental } from '../api/rentals'
import Modal from '../components/Modal'
import ReturnRentalForm from '../components/ReturnRentalForm'
import type { RentalOutlet, ReturnRentalRequest } from '../types/rental'
import { t } from '../i18n'

export default function ReturnRentalPage() {
  const { rental, reload } = useOutletContext<RentalOutlet>()
  const navigate = useNavigate()
  const back = `/rentals/${rental.id}`
  const canReturn = rental.status === 'ACTIVE' && rental.actualReturnAt === null

  async function handleSubmit(request: ReturnRentalRequest) {
    await returnRental(rental.id, request)
    reload() // the page shows the total and what is left to pay
    navigate(back)
  }

  return (
    <Modal title={t('Return the car')} subtitle={`${rental.carName} · ${rental.customerName}`} closeTo={back}>
      {!canReturn ? (
        <div className="state">
          <span className="state__icon">
            <Lock size={26} />
          </span>
          <h2>{t('This car is already back')}</h2>
          <p>{t('The return was saved, or the rental is closed or cancelled.')}</p>
          <Link to={back} className="btn">
            {t('Back to the rental')}
          </Link>
        </div>
      ) : (
        <ReturnRentalForm rental={rental} cancelTo={back} onSubmit={handleSubmit} />
      )}
    </Modal>
  )
}
