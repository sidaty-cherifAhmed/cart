// Route /customers/:id/edit: the "Edit customer" window, on top of the customer's page.
// The customer comes from the page under the window (see CustomerDetailsPage), so there is nothing to load here.
import { useNavigate, useOutletContext } from 'react-router'
import { updateCustomer } from '../api/customers'
import CustomerForm from '../components/CustomerForm'
import Modal from '../components/Modal'
import type { CustomerOutlet } from '../types/customer'
import { customerToFormValues, toCustomerRequest, type CustomerFormValues } from '../utils/customerForm'
import { t } from '../i18n'

export default function EditCustomerPage() {
  const { customer, replace } = useOutletContext<CustomerOutlet>()
  const navigate = useNavigate()
  const back = `/customers/${customer.id}`

  async function handleSubmit(values: CustomerFormValues) {
    replace(await updateCustomer(customer.id, toCustomerRequest(values))) // the page under the window shows the new values
    navigate(back)
  }

  return (
    <Modal title={t('Edit customer')} subtitle={customer.fullName} closeTo={back}>
      <CustomerForm
        initial={customerToFormValues(customer)}
        submitLabel="Save changes"
        cancelTo={back}
        onSubmit={handleSubmit}
      />
    </Modal>
  )
}
