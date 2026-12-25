// One car as a card: big photo, status, name, key facts and price. Clicking opens its details.
import { ArrowUpRight, Calendar, CarFront, Cog, Gauge, Images } from 'lucide-react'
import { Link } from 'react-router'
import type { Car } from '../types/car'
import { coverUrl, kmText, label, priceParts } from '../utils/car'
import StatusBadge from './StatusBadge'
import './CarCard.css'

export default function CarCard({ car }: { car: Car }) {
  const cover = coverUrl(car)
  const km = kmText(car)

  return (
    <Link to={`/cars/${car.id}`} className="car-card">
      <div className="car-card__media">
        {cover ? (
          <img src={cover} alt={`${car.brand} ${car.model}`} loading="lazy" />
        ) : (
          <div className="car-card__empty">
            <CarFront size={40} strokeWidth={1.4} />
          </div>
        )}
        <div className="car-card__badge">
          <StatusBadge status={car.status} />
        </div>
        {car.photos.length > 1 && (
          <span className="car-card__count">
            <Images size={14} />
            {car.photos.length}
          </span>
        )}
      </div>

      <div className="car-card__body">
        <p className="car-card__brand">{car.brand}</p>
        <h3 className="car-card__title">{car.model}</h3>

        <ul className="car-card__facts">
          {car.year !== null && (
            <li>
              <Calendar size={15} />
              {car.year}
            </li>
          )}
          {km && (
            <li>
              <Gauge size={15} />
              {km}
            </li>
          )}
          {car.transmission && (
            <li>
              <Cog size={15} />
              {label(car.transmission)}
            </li>
          )}
        </ul>

        <div className="car-card__foot">
          <div className="car-card__prices">
            {priceParts(car).map((price, index) => (
              <p key={index}>
                <strong>{price.value}</strong> {price.unit && <span>{price.unit}</span>}
              </p>
            ))}
          </div>
          <span className="car-card__go" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  )
}
