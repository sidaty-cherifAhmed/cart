// Route /sales/:id/payments/new: the "Record a payment" window, on top of the sale's page.
// The sale is already loaded by the page under it, so the window gets it through the outlet.
import { useNavigate, useOutletContext } from 'react-router'
import { addSalePayment } from '../api/payments'
import Modal from '../components/Modal'
import PaymentForm from '../components/PaymentForm'
import type { PaymentRequest } from '../types/payment'
import type { SaleOutlet } from '../types/sale'
import { SALE_PAYMENT_TYPES } from '../utils/payment'
import { saleTarget } from '../utils/paymentForm'

export default function AddPaymentPage() {
  const { sale, reload } = useOutletContext<SaleOutlet>()
  const navigate = useNavigate()
  const back = `/sales/${sale.id}`
  const target = saleTarget(sale, SALE_PAYMENT_TYPES)

  async function handleSubmit(request: PaymentRequest) {
    await addSalePayment(sale.id, request)
    reload() // the sale shows the new paid and remaining amounts, and the new payment in its list
    navigate(back)
  }

  return (
    <Modal title={target.title} subtitle={target.subtitle} closeTo={back}>
      <PaymentForm target={target} cancelTo={back} onSubmit={handleSubmit} />
    </Modal>
  )
}
