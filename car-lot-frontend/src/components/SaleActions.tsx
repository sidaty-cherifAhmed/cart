// The action buttons of a sale's page: edit, complete, cancel. Only a RESERVED sale can change; a closed one has none.
// A button that the backend would refuse is switched off, with the reason written under it.
// (The backend still checks everything: these hints only save a round trip.)
import { Ban, CheckCheck, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { cancelSale, completeSale } from '../api/sales'
import type { Sale } from '../types/sale'
import { money } from '../utils/expense'
import ConfirmDialog from './ConfirmDialog'
import './SaleActions.css'
import { t } from '../i18n'

interface Props {
  sale: Sale
  onChanged: () => void // the page asks the sale again
}

// Why this sale cannot be completed yet, or null when it can
function completeBlocker(sale: Sale): string | null {
  // Cash and installment sales alike: a sale is completed only when nothing is left to pay
  if (sale.remainingAmount > 0) {
    return t('A sale must be fully paid first. Still to pay: {{amount}}.', { amount: money(sale.remainingAmount) })
  }
  return null
}

// Why this sale cannot be cancelled yet, or null when it can
function cancelBlocker(sale: Sale): string | null {
  return sale.paidAmount > 0 ? t('The customer has paid {{amount}}. Refund it first, then cancel the sale.', { amount: money(sale.paidAmount) }) : null
}

export default function SaleActions({ sale, onChanged }: Props) {
  const [confirming, setConfirming] = useState<'complete' | 'cancel' | null>(null)

  if (sale.status !== 'RESERVED') return null

  const cannotComplete = completeBlocker(sale)
  const cannotCancel = cancelBlocker(sale)

  async function confirm() {
    // if it fails, the dialog shows the backend's reason
    if (confirming === 'complete') await completeSale(sale.id)
    else await cancelSale(sale.id)
    setConfirming(null)
    onChanged()
  }

  return (
    <div className="sale-actions">
      <div className="sale-actions__row">
        <Link to={`/sales/${sale.id}/edit`} className="btn">
          <Pencil size={16} />
          {t('Edit')}
        </Link>
        <button type="button" className="btn btn--primary" disabled={cannotComplete !== null} onClick={() => setConfirming('complete')}>
          <CheckCheck size={16} />
          {t('Complete sale')}
        </button>
        <button type="button" className="btn btn--danger" disabled={cannotCancel !== null} onClick={() => setConfirming('cancel')}>
          <Ban size={16} />
          {t('Cancel sale')}
        </button>
      </div>

      {(cannotComplete || cannotCancel) && (
        <ul className="sale-actions__hints">
          {cannotComplete && <li>{cannotComplete}</li>}
          {cannotCancel && <li>{cannotCancel}</li>}
        </ul>
      )}

      {confirming === 'complete' && (
        <ConfirmDialog
          title={t('Complete this sale?')}
          message={t('{{car}} will be marked as sold to {{customer}}. A completed sale is closed and cannot be edited.', { car: sale.carName, customer: sale.customerName })}
          confirmLabel={t('Complete sale')}
          icon={CheckCheck}
          tone="neutral"
          onConfirm={confirm}
          onCancel={() => setConfirming(null)}
        />
      )}

      {confirming === 'cancel' && (
        <ConfirmDialog
          title={t('Cancel this sale?')}
          message={t('The reservation is cancelled and {{car}} is available again. This cannot be undone.', { car: sale.carName })}
          confirmLabel={t('Cancel sale')}
          icon={Ban}
          onConfirm={confirm}
          onCancel={() => setConfirming(null)}
        />
      )}
    </div>
  )
}
