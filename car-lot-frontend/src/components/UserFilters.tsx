// The toolbar above the team list: a search box, a sort dropdown, and two chip rows (role and status).
// It only displays the values it is given and reports changes; the page decides what to do.
import { ArrowUpDown, Search } from 'lucide-react'
import type { UserFiltersValue } from '../types/user'
import Input from '../ui/Input'
import Segmented from '../ui/Segmented'
import Select from '../ui/Select'
import './UserFilters.css'
import { t } from '../i18n'

interface Props {
  value: UserFiltersValue
  onChange: (patch: Partial<UserFiltersValue>) => void
}

const ROLES = [
  { value: 'all', label: t('All roles') },
  { value: 'OWNER', label: t('Owner') },
  { value: 'WORKER', label: t('Worker') },
] as const

const STATES = [
  { value: 'all', label: t('Any status') },
  { value: 'active', label: t('Active') },
  { value: 'inactive', label: t('Inactive') },
] as const

// Only the two fields the backend allows for sorting (SORTABLE_FIELDS in UserService.java)
const SORTS = [
  { value: 'createdAt:DESC', label: t('Newest added'), short: t('Newest') },
  { value: 'createdAt:ASC', label: t('Oldest added'), short: t('Oldest') },
  { value: 'fullName:ASC', label: t('Name: A to Z'), short: t('Name A–Z') },
  { value: 'fullName:DESC', label: t('Name: Z to A'), short: t('Name Z–A') },
] as const

export default function UserFilters({ value, onChange }: Props) {
  return (
    <section className="ufilters card" aria-label={t('Search and filters')}>
      <Input
        className="ufilters__search"
        icon={Search}
        type="search"
        placeholder={t('Search name or phone')}
        aria-label={t('Search team')}
        value={value.q}
        onChange={(e) => onChange({ q: e.target.value })}
      />

      <Select
        className="ufilters__sort"
        icon={ArrowUpDown}
        ariaLabel="Sort by"
        value={value.sort}
        options={[...SORTS]}
        onChange={(sort) => onChange({ sort })}
      />

      {/* Two chip rows: which role, and which account status */}
      <div className="ufilters__chips">
        <Segmented
          variant="chips"
          ariaLabel={t('Role')}
          value={value.role}
          onChange={(role) => onChange({ role })}
          options={[...ROLES]}
        />
        <Segmented
          variant="chips"
          ariaLabel="Account status"
          value={value.status}
          onChange={(status) => onChange({ status })}
          options={[...STATES]}
        />
      </div>
    </section>
  )
}
