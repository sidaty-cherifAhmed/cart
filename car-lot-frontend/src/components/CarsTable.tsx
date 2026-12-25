// The cars as a table (desktop). On narrow screens the table is hidden and cards are shown instead,
// because a table with 7 columns cannot be read on a phone.
import { CarFront, ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type { Car } from '../types/car'
import { coverUrl, kmText, label, priceParts } from '../utils/car'
import CarCard from './CarCard'
import StatusBadge from './StatusBadge'
import './CarsTable.css'
import { t } from '../i18n'

export default function CarsTable({ cars }: { cars: Car[] }) {
  const navigate = useNavigate()

  return (
    <>
      <div className="table-wrap card">
        <table className="table">
          <thead>
            <tr>
              <th>{t('Car')}</th>
              <th>{t('Year')}</th>
              <th>{t('Mileage')}</th>
              <th>{t('Fuel')}</th>
              <th>{t('Status')}</th>
              <th className="num">{t('Price')}</th>
              <th aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => {
              const cover = coverUrl(car)
              return (
                // The whole row is clickable; the name is a real link for keyboards and screen readers
                <tr key={car.id} onClick={() => navigate(`/cars/${car.id}`)}>
                  <td>
                    <div className="table__car">
                      <div className="table__thumb">
                        {cover ? <img src={cover} alt="" loading="lazy" /> : <CarFront size={20} />}
                      </div>
                      <div>
                        <Link to={`/cars/${car.id}`} onClick={(e) => e.stopPropagation()}>
                          {car.brand} {car.model}
                        </Link>
                        <small>{car.plateNumber ?? t('No plate')}</small>
                      </div>
                    </div>
                  </td>
                  <td>{car.year ?? '—'}</td>
                  <td>{kmText(car) ?? '—'}</td>
                  <td>{car.fuelType ? label(car.fuelType) : '—'}</td>
                  <td>
                    <StatusBadge status={car.status} />
                  </td>
                  <td className="num">
                    {priceParts(car).map((price, index) => (
                      <div key={index}>
                        <strong>{price.value}</strong> {price.unit && <small>{price.unit}</small>}
                      </div>
                    ))}
                  </td>
                  <td className="table__go">
                    <ChevronRight size={18} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Phones: cards */}
      <div className="table-fallback">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </div>
    </>
  )
}
