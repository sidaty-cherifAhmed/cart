// A dropdown to choose ONE customer, with a search box (name, phone or national ID).
// Used in the sale form and in the sales filters.
import { UserRound } from 'lucide-react'
import { useCallback } from 'react'
import { searchCustomers } from '../api/customers'
import type { PickedCustomer } from '../types/sale'
import { toPickedCustomer } from '../utils/customer'
import SearchPicker from './SearchPicker'
import { t } from '../i18n'

interface Props {
  value: PickedCustomer | null
  onChange: (customer: PickedCustomer | null) => void
  label?: string
  ariaLabel?: string
  placeholder?: string
  clearable?: boolean // show a small X to go back to "no customer"
  hideBlacklisted?: boolean // a blacklisted customer cannot buy, so the sale form does not offer them
  className?: string
}

export default function CustomerPicker({ placeholder = t('Choose a customer'), hideBlacklisted = false, ...rest }: Props) {
  const load = useCallback(
    async (q: string) => {
      const page = await searchCustomers({
        q,
        size: 8,
        sortBy: 'createdAt',
        direction: 'DESC',
        blacklisted: hideBlacklisted ? false : undefined,
      })
      return page.content.map(toPickedCustomer)
    },
    [hideBlacklisted],
  )

  return (
    <SearchPicker
      {...rest}
      load={load}
      icon={UserRound}
      placeholder={placeholder}
      searchPlaceholder="Name, phone or ID"
      noneFound="No customer found."
      clearLabel="Show all customers"
      title={(customer) => customer.name}
      detail={(customer) => customer.phone}
      tag={(customer) => customer.phone}
    />
  )
}
