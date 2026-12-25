// A thin bar showing how much of the price is paid. Flat ink on grey, no color: the numbers say the rest.
import type { Sale } from '../types/sale'
import { paidPercent } from '../utils/sale'
import './PaidBar.css'
import { t } from '../i18n'

interface Props {
  sale: Pick<Sale, 'paidAmount' | 'salePrice'>
  tone?: 'light' | 'dark' // dark = on the dark money block
  faded?: boolean // a cancelled sale
}

export default function PaidBar({ sale, tone = 'light', faded = false }: Props) {
  const percent = paidPercent(sale)
  return (
    <div
      className={`paidbar paidbar--${tone}${faded ? ' is-faded' : ''}`}
      role="progressbar"
      aria-label={t('Paid')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <i style={{ width: `${percent}%` }} />
    </div>
  )
}
