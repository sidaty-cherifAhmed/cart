// Route /rentals/:id/payments/new: the "Record a payment" window, on top of the rental's page.
// The customer pays AFTER the return, so the page only offers this once the total exists.
import { useNavigate, useOutletContext } from 'react-router'
import { addRentalPayment } from '../api/payments'
import Modal from '../components/Modal'
import PaymentForm from '../components/PaymentForm'
import type { PaymentRequest } from '../types/payment'
import type { RentalOutlet } from '../types/rental'
import { rentalTarget } from '../utils/paymentForm'

export default function AddRentalPaymentPage() {
  const { rental, reload } = useOutletContext<RentalOutlet>()
  const navigate = useNavigate()
  const back = `/rentals/${rental.id}`
  const target = rentalTarget(rental)

  async function handleSubmit(request: PaymentRequest) {
    await addRentalPayment(rental.id, request)
    reload()
    navigate(back)
  }

  return (
    <Modal title={target.title} subtitle={target.subtitle} closeTo={back}>
      <PaymentForm target={target} cancelTo={back} onSubmit={handleSubmit} />
    </Modal>
  )
}
