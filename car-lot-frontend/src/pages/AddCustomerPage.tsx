// Route /customers/new: the "Add a customer" window, on top of the customer list.
// After saving, goes to the new customer's page.
import { useNavigate } from 'react-router'
import { createCustomer } from '../api/customers'
import CustomerForm from '../components/CustomerForm'
import Modal from '../components/Modal'
import { toCustomerRequest, type CustomerFormValues } from '../utils/customerForm'
import { t } from '../i18n'

export default function AddCustomerPage() {
  const navigate = useNavigate()

  async function handleSubmit(values: CustomerFormValues) {
    const customer = await createCustomer(toCustomerRequest(values))
    navigate(`/customers/${customer.id}`)
  }

  return (
    <Modal title={t('Add a customer')} subtitle={t('Only the name and phone are required.')} closeTo="/customers">
      <CustomerForm submitLabel={t('Add customer')} cancelTo="/customers" onSubmit={handleSubmit} />
    </Modal>
  )
}
