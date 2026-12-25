// The toolbar above the customers list: a search box, blacklist chips and a sort dropdown.
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, Search } from 'lucide-react'
import type { CustomerFiltersValue } from '../types/customer'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import './CustomerFilters.css'
import { t } from '../i18n'

interface Props {
  value: CustomerFiltersValue
  onChange: (patch: Partial<CustomerFiltersValue>) => void
}

const STATES = [
  { value: 'all', label: t('All') },
  { value: 'clear', label: t('In good standing') },
  { value: 'blacklisted', label: t('Blacklisted') },
] as const

// Only the two fields the backend allows for sorting (SORTABLE_FIELDS in CustomerService.java)
const SORTS = [
  { value: 'createdAt:DESC', label: t('Newest added'), short: t('Newest') },
  { value: 'createdAt:ASC', label: t('Oldest added'), short: t('Oldest') },
  { value: 'fullName:ASC', label: t('Name: A to Z'), short: t('Name A–Z') },
  { value: 'fullName:DESC', label: t('Name: Z to A'), short: t('Name Z–A') },
] as const

export default function CustomerFilters({ value, onChange }: Props) {
  return (
    <section className="cfilters card" aria-label={t('Search and filters')}>
      <Input
        className="cfilters__search"
        icon={Search}
        type="search"
        placeholder={t('Search name, phone or national ID')}
        aria-label={t('Search customers')}
        value={value.q}
        onChange={(e) => onChange({ q: e.target.value })}
      />

      <Select
        className="cfilters__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      <Segmented
        className="cfilters__state"
        variant="chips"
        ariaLabel={t('Blacklist')}
        value={value.blacklisted}
        onChange={(blacklisted) => onChange({ blacklisted })}
        options={[...STATES]}
      />
    </section>
  )
}
