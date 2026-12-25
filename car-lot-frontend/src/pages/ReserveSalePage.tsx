// Route /sales/new: the "New sale" window (reserve a car for a customer), on top of the sales list.
// /sales/new?carId=5 and ?customerId=3 start with that car and that customer already chosen
// (the car page and the customer page link here like that).
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useFromAddress } from '../hooks/useFromAddress'
import { fetchPickedCar, fetchPickedCustomer } from '../api/picked'
import { reserveSale } from '../api/sales'
import Modal from '../components/Modal'
import SaleForm from '../components/SaleForm'
import type { SaleRequest } from '../types/sale'
import { emptySaleForm } from '../utils/saleForm'
import { t } from '../i18n'

export default function ReserveSalePage() {
  const navigate = useNavigate()
  const { search } = useLocation() // keeps "?carId=5" when we go back to the list
  const [params] = useSearchParams()
  const car = useFromAddress(Number(params.get('carId')) || null, fetchPickedCar)
  const customer = useFromAddress(Number(params.get('customerId')) || null, fetchPickedCustomer)
  const back = `/sales${search}`

  async function handleSubmit(request: SaleRequest) {
    const sale = await reserveSale(request)
    // The next step is the first payment, so go straight to the new sale
    navigate(`/sales/${sale.id}`)
  }

  return (
    <Modal title={t('New sale')} subtitle={t('Reserve a car for a customer. Payments come next.')} closeTo={back}>
      {car !== undefined && customer !== undefined && (
        <SaleForm
          mode="reserve"
          initial={emptySaleForm(car, customer)}
          submitLabel="Reserve the car"
          cancelTo={back}
          onSubmit={handleSubmit}
        />
      )}
    </Modal>
  )
}
