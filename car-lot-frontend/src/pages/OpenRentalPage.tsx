// Route /rentals/new: the "New rental" window (a customer takes a car), on top of the rentals list.
// /rentals/new?carId=5 and ?customerId=3 start with that car and that customer already chosen
// (the car page and the customer page link here like that).
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useFromAddress } from '../hooks/useFromAddress'
import { fetchPickedCar, fetchPickedCustomer } from '../api/picked'
import { openRental } from '../api/rentals'
import Modal from '../components/Modal'
import RentalForm from '../components/RentalForm'
import type { RentalRequest } from '../types/rental'
import { emptyRentalForm } from '../utils/rentalForm'
import { t } from '../i18n'

export default function OpenRentalPage() {
  const navigate = useNavigate()
  const { search } = useLocation() // keeps "?carId=5" when we go back to the list
  const [params] = useSearchParams()
  const car = useFromAddress(Number(params.get('carId')) || null, fetchPickedCar)
  const customer = useFromAddress(Number(params.get('customerId')) || null, fetchPickedCustomer)
  const back = `/rentals${search}`

  async function handleSubmit(request: RentalRequest) {
    const rental = await openRental(request)
    navigate(`/rentals/${rental.id}`)
  }

  return (
    <Modal title={t('New rental')} subtitle={t('A customer takes a car. The customer pays when it comes back.')} closeTo={back}>
      {car !== undefined && customer !== undefined && (
        <RentalForm mode="open" initial={emptyRentalForm(car, customer)} submitLabel={t('Open the rental')} cancelTo={back} onSubmit={handleSubmit} />
      )}
    </Modal>
  )
}
