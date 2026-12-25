// The toolbar above the sales list: search, car, customer, sort, status chips, terms chips and a period.
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, Search } from 'lucide-react'
import type { PickedCar } from '../types/expense'
import type { PickedCustomer, SaleFiltersValue } from '../types/sale'
import CarPicker from '../ui/CarPicker'
import CustomerPicker from '../ui/CustomerPicker'
import DatePicker from '../ui/DatePicker'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import { todayIso } from '../utils/expense'
import { STATUSES, TERMS } from '../utils/sale'
import './SaleFilters.css'
import { t } from '../i18n'

interface Props {
  value: SaleFiltersValue
  onChange: (patch: Partial<SaleFiltersValue>) => void
  car: PickedCar | null
  onCar: (car: PickedCar | null) => void
  customer: PickedCustomer | null
  onCustomer: (customer: PickedCustomer | null) => void
}

// Only the four fields the backend allows for sorting (SORTABLE_FIELDS in SaleService.java)
const SORTS = [
  { value: 'reservedAt:DESC', label: t('Newest first'), short: t('Newest') },
  { value: 'reservedAt:ASC', label: t('Oldest first'), short: t('Oldest') },
  { value: 'salePrice:DESC', label: t('Highest price'), short: t('Highest') },
  { value: 'salePrice:ASC', label: t('Lowest price'), short: t('Lowest') },
  { value: 'soldAt:DESC', label: t('Recently sold'), short: t('Sold') },
] as const

const STATUS_CHIPS = [{ value: 'all' as const, label: t('All') }, ...STATUSES]
const TERMS_CHIPS = [{ value: 'all' as const, label: t('Any terms') }, ...TERMS.map(({ value, label }) => ({ value, label }))]

const PERIODS = [
  { value: 'all', label: t('All time') },
  { value: 'month', label: t('This month') },
  { value: 'last', label: t('Last month') },
  { value: 'custom', label: t('Pick dates') },
] as const

export default function SaleFilters({ value, onChange, car, onCar, customer, onCustomer }: Props) {
  return (
    <section className="sfilters card" aria-label={t('Search and filters')}>
      <Input
        className="sfilters__search"
        icon={Search}
        type="search"
        placeholder={t('Customer, phone, car or plate')}
        aria-label={t('Search sales')}
        value={value.text}
        onChange={(e) => onChange({ text: e.target.value })}
      />

      <CarPicker className="sfilters__car" ariaLabel="Filter by car" placeholder={t('All cars')} clearable value={car} onChange={onCar} />

      <CustomerPicker
        className="sfilters__customer"
        ariaLabel="Filter by customer"
        placeholder={t('All customers')}
        clearable
        value={customer}
        onChange={onCustomer}
      />

      <Select
        className="sfilters__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      <Segmented
        className="sfilters__status"
        variant="chips"
        ariaLabel={t('Status')}
        value={value.status}
        onChange={(status) => onChange({ status })}
        options={STATUS_CHIPS}
      />

      <div className="sfilters__more">
        <Segmented
          variant="chips"
          ariaLabel="Payment terms"
          value={value.terms}
          onChange={(terms) => onChange({ terms })}
          options={TERMS_CHIPS}
        />
        <Segmented
          variant="chips"
          ariaLabel="Reserved in"
          value={value.period}
          onChange={(period) => onChange({ period })}
          options={[...PERIODS]}
        />

        {value.period === 'custom' && (
          <div className="sfilters__dates">
            <DatePicker placeholder={t('From')} max={value.to || todayIso()} value={value.from} onChange={(from) => onChange({ from })} />
            <DatePicker placeholder={t('To')} value={value.to} onChange={(to) => onChange({ to })} />
          </div>
        )}
      </div>
    </section>
  )
}
