// A dropdown to choose ONE car, with a search box. Used in the expense and sale forms and in their filters.
// The searching and the keyboard work live in SearchPicker; this file only says "search cars".
import { CarFront } from 'lucide-react'
import { useCallback } from 'react'
import { searchCars } from '../api/cars'
import type { PickedCar } from '../types/expense'
import { toPickedCar } from '../utils/car'
import SearchPicker from './SearchPicker'
import { t } from '../i18n'

interface Props {
  value: PickedCar | null
  onChange: (car: PickedCar | null) => void
  label?: string
  ariaLabel?: string
  placeholder?: string
  clearable?: boolean // show a small X to go back to "no car"
  use?: 'sale' | 'rent' // only the cars that can be sold (or rented) right now: available, and offered for that
  className?: string
}

export default function CarPicker({ placeholder = t('Choose a car'), use, ...rest }: Props) {
  const load = useCallback(
    async (q: string) => {
      const page = await searchCars({
        q,
        size: 8,
        sortBy: 'createdAt',
        direction: 'DESC',
        status: use ? 'AVAILABLE' : undefined,
      })
      // the backend cannot filter "not rent-only" / "not sale-only" in one parameter, so that part is done here
      const excluded = use === 'sale' ? 'RENT' : use === 'rent' ? 'SALE' : null
      return page.content.filter((car) => car.purpose !== excluded).map(toPickedCar)
    },
    [use],
  )

  return (
    <SearchPicker
      {...rest}
      load={load}
      icon={CarFront}
      placeholder={placeholder}
      searchPlaceholder={t('Brand, model or plate')}
      noneFound={use ? (use === 'sale' ? t('No car is available for sale.') : t('No car is available for rent.')) : t('No car found.')}
      clearLabel={t('Show all cars')}
      title={(car) => car.name}
      detail={(car) => [car.year, car.plate].filter(Boolean).join(' · ') || t('No plate number')}
      tag={(car) => car.plate}
    />
  )
}
