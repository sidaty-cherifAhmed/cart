// "Cars by status": ONE bar split into the five statuses, then the figures that help decide what to do with the stock.
// Question it answers: how much of the stock is idle? The bar prints the SHARE of each part where it fits, the legend
// prints the COUNT, so no number is repeated. Under the bar: the value of the stock for sale, how busy the rental
// fleet is, and the cars that have waited too long (maybe lower their price).
import { useState } from 'react'
import { Link } from 'react-router'
import { compactAmount } from '../charts/format'
import { labelOn, SERIES, STATUS_COLORS } from '../charts/palette'
import type { CarStatus } from '../types/car'
import type { Stock } from '../types/dashboard'
import { money } from '../utils/expense'
import { plural } from '../utils/text'
import ChartCard from './ChartCard'
import './StockStatusCard.css'
import { t } from '../i18n'

const LABELS: Record<CarStatus, string> = {
  AVAILABLE: t('Available'),
  RESERVED: t('Reserved'),
  RENTED: t('Rented'),
  MAINTENANCE: t('In maintenance'),
  SOLD: t('Sold'),
}

// A block prints its share only when it is wide enough for the text: below this share it prints nothing
// (its value is in the legend, the hover line and the table view). 15% of the narrowest bar (a phone, about 290px)
// is 43px, and "15%" in bold 12px with 6px of padding on each side needs about 38px, so the text always fits.
const MIN_SHARE_TO_PRINT = 15

export default function StockStatusCard({ stock }: { stock: Stock }) {
  const [active, setActive] = useState<CarStatus | null>(null)
  const total = stock.totalCars

  const share = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0)
  const activeInfo = stock.byStatus.find((s) => s.status === active)

  return (
    <ChartCard
      title={t('Cars by status')}
      question={t('How much of the stock is idle?')}
      description={t('One bar with the {{total}} split by status: {{list}}.', {
        total: plural(total, 'car'),
        list: stock.byStatus.map((s) => `${s.count} ${LABELS[s.status]}`).join(', '),
      })}
      table={{
        columns: [t('Status'), t('Cars'), t('Share (%)')],
        rows: stock.byStatus.map((s) => [LABELS[s.status], s.count, share(s.count)]),
      }}
      empty={total === 0}
      emptyText={t('No cars yet. Add your first car.')}
      height="auto"
      footer={<StockFooter stock={stock} />}
    >
      <div className="seg">
        {/* The bar: a part at zero draws nothing; a 2px gap of the surface color separates the parts */}
        <div className="seg__bar" onMouseLeave={() => setActive(null)}>
          {stock.byStatus
            .filter((s) => s.count > 0)
            .map((s) => {
              const color = STATUS_COLORS[s.status]
              return (
                <div
                  key={s.status}
                  className={`seg__part${active && active !== s.status ? ' is-dim' : ''}`}
                  style={{ flexGrow: s.count, background: color, color: labelOn(color) }}
                  onMouseEnter={() => setActive(s.status)}
                  onClick={() => setActive(s.status)}
                >
                  {share(s.count) >= MIN_SHARE_TO_PRINT ? `${share(s.count)}%` : ''}
                </div>
              )
            })}
        </div>

        {/* What the pointer is on (or the total). It is a fixed line, so the card never jumps. */}
        <p className="seg__readout">
          {activeInfo
            ? `${LABELS[activeInfo.status]}: ${plural(activeInfo.count, 'car')} (${share(activeInfo.count)}%)`
            : t('{{total}} in total', { total: plural(total, 'car') })}
        </p>

        {/* The legend: names in the order of the blocks, with the count. A status with no car stays, in grey. */}
        <ul className="seg__legend">
          {stock.byStatus.map((s) => (
            <li
              key={s.status}
              className={s.count === 0 ? 'is-zero' : ''}
              onMouseEnter={() => s.count > 0 && setActive(s.status)}
              onMouseLeave={() => setActive(null)}
            >
              <i style={{ background: STATUS_COLORS[s.status] }} />
              <span>{LABELS[s.status]}</span>
              <b>{s.count}</b>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  )
}

// Under the bar. It is outside the picture, so a screen reader reads it (the list has links).
function StockFooter({ stock }: { stock: Stock }) {
  const { rentable, rentedNow } = stock.rentalFleet
  const usage = rentable > 0 ? Math.round((rentedNow / rentable) * 100) : 0

  return (
    <div className="stockfoot">
      <dl className="stockfoot__figures">
        <div>
          <dt>{t('Stock for sale')}</dt>
          <dd title={money(stock.availableStockValue)}>
            {compactAmount(stock.availableStockValue)} <small>{t('MRU')}</small>
          </dd>
          <p>{t('Asking prices of the available cars')}</p>
        </div>

        <div>
          <dt>{t('Rental fleet out')}</dt>
          <dd>
            {rentable > 0 ? t('{{rented}} of {{total}}', { rented: rentedNow, total: rentable }) : t('No cars for rent')}
            {rentable > 0 && <small> · {usage}%</small>}
          </dd>
          {/* A meter: the track is a light step of the same blue as the fill, so the whole bar reads as "the fleet" */}
          {rentable > 0 && (
            <div className="meter" role="img" aria-label={t('{{rented}} of {{total}} rentable cars are out', { rented: rentedNow, total: rentable })}>
              <i style={{ width: `${usage}%`, background: SERIES.first }} />
            </div>
          )}
        </div>
      </dl>

      <div className="stockfoot__old">
        <h3>{t('Waiting more than {{time}}', { time: plural(stock.oldStockDays, 'day') })}</h3>
        {stock.oldStockCount === 0 ? (
          <p className="stockfoot__calm">{t('No available car has waited that long.')}</p>
        ) : (
          <>
            <ul>
              {stock.oldStock.map((car) => (
                <li key={car.id}>
                  <Link to={`/cars/${car.id}`}>
                    <span>
                      <b>{car.name}</b>
                      {car.plateNumber && <small>{car.plateNumber}</small>}
                    </span>
                    <span className="stockfoot__days">
                      {plural(car.daysInStock, 'day')}
                      {car.askingPrice !== null && <small>{money(car.askingPrice)}</small>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {stock.oldStockCount > stock.oldStock.length && (
              <p className="stockfoot__more">{t('and {{count}} more', { count: stock.oldStockCount - stock.oldStock.length })}</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
