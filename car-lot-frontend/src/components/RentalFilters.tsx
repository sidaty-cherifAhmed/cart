// The toolbar above the rentals list: search, car, customer, sort, quick views and a period.
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, Search } from 'lucide-react'
import type { PickedCar } from '../types/expense'
import type { RentalFiltersValue } from '../types/rental'
import type { PickedCustomer } from '../types/sale'
import CarPicker from '../ui/CarPicker'
import CustomerPicker from '../ui/CustomerPicker'
import DatePicker from '../ui/DatePicker'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import { todayIso } from '../utils/expense'
import { VIEWS } from '../utils/rental'
import './RentalFilters.css'
import { t } from '../i18n'

interface Props {
  value: RentalFiltersValue
  onChange: (patch: Partial<RentalFiltersValue>) => void
  car: PickedCar | null
  onCar: (car: PickedCar | null) => void
  customer: PickedCustomer | null
  onCustomer: (customer: PickedCustomer | null) => void
}

// Only the five fields the backend allows for sorting (SORTABLE_FIELDS in RentalService.java)
const SORTS = [
  { value: 'startAt:DESC', label: t('Newest first'), short: t('Newest') },
  { value: 'startAt:ASC', label: t('Oldest first'), short: t('Oldest') },
  { value: 'expectedReturnAt:ASC', label: t('Due soonest'), short: t('Due') },
  { value: 'actualReturnAt:DESC', label: t('Recently returned'), short: t('Returned') },
  { value: 'totalAmount:DESC', label: t('Highest total'), short: t('Highest') },
] as const

const PERIODS = [
  { value: 'all', label: t('All time') },
  { value: 'month', label: t('This month') },
  { value: 'last', label: t('Last month') },
  { value: 'custom', label: t('Pick dates') },
] as const

export default function RentalFilters({ value, onChange, car, onCar, customer, onCustomer }: Props) {
  return (
    <section className="rfilters card" aria-label={t('Search and filters')}>
      <Input
        className="rfilters__search"
        icon={Search}
        type="search"
        placeholder={t('Customer, phone, car or plate')}
        aria-label={t('Search rentals')}
        value={value.text}
        onChange={(e) => onChange({ text: e.target.value })}
      />

      <CarPicker className="rfilters__car" ariaLabel="Filter by car" placeholder={t('All cars')} clearable value={car} onChange={onCar} />

      <CustomerPicker
        className="rfilters__customer"
        ariaLabel="Filter by customer"
        placeholder={t('All customers')}
        clearable
        value={customer}
        onChange={onCustomer}
      />

      <Select
        className="rfilters__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      <Segmented
        className="rfilters__views"
        variant="chips"
        ariaLabel={t('Show')}
        value={value.view}
        onChange={(view) => onChange({ view })}
        options={VIEWS}
      />

      <div className="rfilters__when">
        <Segmented
          className="rfilters__period"
          variant="chips"
          ariaLabel="Started in"
          value={value.period}
          onChange={(period) => onChange({ period })}
          options={[...PERIODS]}
        />

        {value.period === 'custom' && (
          <div className="rfilters__dates">
            <DatePicker placeholder={t('From')} max={value.to || todayIso()} value={value.from} onChange={(from) => onChange({ from })} />
            <DatePicker placeholder={t('To')} value={value.to} onChange={(to) => onChange({ to })} />
          </div>
        )}
      </div>
    </section>
  )
}
