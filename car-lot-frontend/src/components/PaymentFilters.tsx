// The toolbar above the cashbook: search by transaction number, sort, type chips, method chips and a period.
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, Search } from 'lucide-react'
import type { PaymentFiltersValue, PaymentType } from '../types/payment'
import DatePicker from '../ui/DatePicker'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import { todayIso } from '../utils/expense'
import { METHODS, TYPE_LABELS } from '../utils/payment'
import './PaymentFilters.css'
import { t } from '../i18n'

interface Props {
  value: PaymentFiltersValue
  onChange: (patch: Partial<PaymentFiltersValue>) => void
}

// Only the two fields the backend allows for sorting (SORTABLE_FIELDS in PaymentService.java)
const SORTS = [
  { value: 'paidAt:DESC', label: t('Newest first'), short: t('Newest') },
  { value: 'paidAt:ASC', label: t('Oldest first'), short: t('Oldest') },
  { value: 'amount:DESC', label: t('Highest amount'), short: t('Highest') },
  { value: 'amount:ASC', label: t('Lowest amount'), short: t('Lowest') },
] as const

const TYPE_CHIPS = [
  { value: 'all' as const, label: t('All types') },
  ...(Object.keys(TYPE_LABELS) as PaymentType[])
    .map((type) => ({ value: type, label: TYPE_LABELS[type] })),
]

const METHOD_CHIPS = [{ value: 'all' as const, label: t('Any method') }, ...METHODS.map(({ value, label }) => ({ value, label }))]

const PERIODS = [
  { value: 'all', label: t('All time') },
  { value: 'today', label: t('Today') },
  { value: 'month', label: t('This month') },
  { value: 'custom', label: t('Pick dates') },
] as const

export default function PaymentFilters({ value, onChange }: Props) {
  return (
    <section className="pfilters card" aria-label={t('Search and filters')}>
      <Input
        className="pfilters__search"
        icon={Search}
        type="search"
        placeholder={t('Transaction number')}
        aria-label={t('Search by transaction number')}
        value={value.reference}
        onChange={(e) => onChange({ reference: e.target.value })}
      />

      <Select
        className="pfilters__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      <Segmented
        className="pfilters__chips"
        variant="chips"
        ariaLabel="Type"
        value={value.type}
        onChange={(type) => onChange({ type })}
        options={TYPE_CHIPS}
      />

      <Segmented
        className="pfilters__chips"
        variant="chips"
        ariaLabel="Method"
        value={value.method}
        onChange={(method) => onChange({ method })}
        options={METHOD_CHIPS}
      />

      <div className="pfilters__when">
        <Segmented
          className="pfilters__chips"
          variant="chips"
          ariaLabel="Period"
          value={value.period}
          onChange={(period) => onChange({ period })}
          options={[...PERIODS]}
        />

        {value.period === 'custom' && (
          <div className="pfilters__dates">
            <DatePicker placeholder={t('From')} max={value.to || todayIso()} value={value.from} onChange={(from) => onChange({ from })} />
            <DatePicker placeholder={t('To')} max={todayIso()} value={value.to} onChange={(to) => onChange({ to })} />
          </div>
        )}
      </div>
    </section>
  )
}
