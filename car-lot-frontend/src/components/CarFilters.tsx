// The toolbar above the cars list: search, status chips, purpose + sort dropdowns, grid/table switch.
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, LayoutGrid, Rows3, Search, Tag } from 'lucide-react'
import type { CarFiltersValue } from '../types/car'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import './CarFilters.css'
import { t } from '../i18n'

export type CarsView = 'grid' | 'table'

interface Props {
  value: CarFiltersValue
  onChange: (patch: Partial<CarFiltersValue>) => void
  view: CarsView
  onViewChange: (view: CarsView) => void
}

const STATUSES = [
  { value: '', label: t('All') },
  { value: 'AVAILABLE', label: t('Available') },
  { value: 'RESERVED', label: t('Reserved') },
  { value: 'RENTED', label: t('Rented') },
  { value: 'MAINTENANCE', label: t('Maintenance') },
  { value: 'SOLD', label: t('Sold') },
] as const

const PURPOSES = [
  { value: '', label: 'All purposes', short: t('Purpose') },
  { value: 'SALE', label: t('For sale'), short: t('Sale') },
  { value: 'RENT', label: t('For rent'), short: t('Rent') },
  { value: 'BOTH', label: t('Sale and rent'), short: t('Both') },
] as const

// Only fields the backend allows for sorting (SORTABLE_FIELDS in CarService.java)
const SORTS = [
  { value: 'createdAt:DESC', label: t('Newest added'), short: t('Newest') },
  { value: 'askingPrice:ASC', label: t('Price: low to high'), short: t('Price ↑') },
  { value: 'askingPrice:DESC', label: t('Price: high to low'), short: t('Price ↓') },
  { value: 'year:DESC', label: t('Year: newest'), short: t('Year') },
  { value: 'mileageKm:ASC', label: t('Mileage: lowest'), short: t('Mileage') },
] as const

export default function CarFilters({ value, onChange, view, onViewChange }: Props) {
  return (
    <section className="toolbar card" aria-label={t('Search and filters')}>
      <Input
        className="toolbar__search"
        icon={Search}
        type="search"
        placeholder={t('Search brand, model or plate')}
        aria-label={t('Search cars')}
        value={value.q}
        onChange={(e) => onChange({ q: e.target.value })}
      />

      <Select
        className="toolbar__purpose"
        icon={Tag}
        ariaLabel={t('Purpose')}
        value={value.purpose}
        options={[...PURPOSES]}
        onChange={(purpose) => onChange({ purpose })}
      />

      <Select
        className="toolbar__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      <Segmented
        className="toolbar__view"
        ariaLabel="View"
        iconOnly
        value={view}
        onChange={onViewChange}
        options={[
          { value: 'grid', label: t('Cards'), icon: LayoutGrid },
          { value: 'table', label: t('Table'), icon: Rows3 },
        ]}
      />

      <Segmented
        className="toolbar__status"
        variant="chips"
        ariaLabel={t('Status')}
        value={value.status}
        onChange={(status) => onChange({ status })}
        options={[...STATUSES]}
      />
    </section>
  )
}
