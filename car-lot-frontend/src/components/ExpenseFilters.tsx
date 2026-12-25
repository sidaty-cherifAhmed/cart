// The toolbar above the expenses list: search, car, sort, category chips and a period.
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, Search } from 'lucide-react'
import type { ExpenseFiltersValue, PickedCar } from '../types/expense'
import CarPicker from '../ui/CarPicker'
import DatePicker from '../ui/DatePicker'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import { CATEGORIES, todayIso } from '../utils/expense'
import './ExpenseFilters.css'
import { t } from '../i18n'

interface Props {
  value: ExpenseFiltersValue
  onChange: (patch: Partial<ExpenseFiltersValue>) => void
  car: PickedCar | null
  onCar: (car: PickedCar | null) => void
}

// Only the three fields the backend allows for sorting (SORTABLE_FIELDS in ExpenseService.java)
const SORTS = [
  { value: 'spentAt:DESC', label: t('Newest first'), short: t('Newest') },
  { value: 'spentAt:ASC', label: t('Oldest first'), short: t('Oldest') },
  { value: 'amount:DESC', label: t('Highest amount'), short: t('Highest') },
  { value: 'amount:ASC', label: t('Lowest amount'), short: t('Lowest') },
  { value: 'createdAt:DESC', label: t('Recently recorded'), short: t('Recorded') },
] as const

const CATEGORY_CHIPS = [{ value: 'all' as const, label: t('All') }, ...CATEGORIES.map(({ value, label }) => ({ value, label }))]

const PERIODS = [
  { value: 'all', label: t('All time') },
  { value: 'month', label: t('This month') },
  { value: 'last', label: t('Last month') },
  { value: 'custom', label: t('Pick dates') },
] as const

export default function ExpenseFilters({ value, onChange, car, onCar }: Props) {
  return (
    <section className="efilters card" aria-label={t('Search and filters')}>
      <Input
        className="efilters__search"
        icon={Search}
        type="search"
        placeholder={t('Search in the description')}
        aria-label={t('Search expenses')}
        value={value.text}
        onChange={(e) => onChange({ text: e.target.value })}
      />

      <CarPicker
        className="efilters__car"
        ariaLabel="Filter by car"
        placeholder={t('All cars')}
        clearable
        value={car}
        onChange={onCar}
      />

      <Select
        className="efilters__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      <Segmented
        className="efilters__cats"
        variant="chips"
        ariaLabel={t('Category')}
        value={value.category}
        onChange={(category) => onChange({ category })}
        options={CATEGORY_CHIPS}
      />

      <div className="efilters__when">
        <Segmented
          className="efilters__period"
          variant="chips"
          ariaLabel="Period"
          value={value.period}
          onChange={(period) => onChange({ period })}
          options={[...PERIODS]}
        />

        {value.period === 'custom' && (
          <div className="efilters__dates">
            <DatePicker placeholder={t('From')} max={value.to || todayIso()} value={value.from} onChange={(from) => onChange({ from })} />
            <DatePicker placeholder={t('To')} value={value.to} onChange={(to) => onChange({ to })} />
          </div>
        )}
      </div>
    </section>
  )
}
