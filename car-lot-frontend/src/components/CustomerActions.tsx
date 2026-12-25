// The action buttons of the customer page: edit, blacklist (or remove from the blacklist), delete.
import { Ban, Pencil, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { deleteCustomer, setCustomerBlacklist } from '../api/customers'
import type { Customer } from '../types/customer'
import { Textarea } from '../ui/Input'
import ConfirmDialog from './ConfirmDialog'
import { t } from '../i18n'

const REASON_MAX = 255 // same limit as the backend (BlacklistRequest.java)

interface Props {
  customer: Customer
  onUpdated: (customer: Customer) => void // gives the page the updated customer so it refreshes
}

// Which popup is open (only one at a time)
type Dialog = 'blacklist' | 'unblacklist' | 'delete' | null

export default function CustomerActions({ customer, onUpdated }: Props) {
  const navigate = useNavigate()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [reason, setReason] = useState('')

  function openBlacklist() {
    setReason('') // always start with an empty reason
    setDialog('blacklist')
  }

  // If any of these fail, the popup stays open and shows the backend's message
  async function confirmBlacklist() {
    onUpdated(await setCustomerBlacklist(customer.id, true, reason.trim()))
    setDialog(null)
  }

  async function confirmUnblacklist() {
    onUpdated(await setCustomerBlacklist(customer.id, false))
    setDialog(null)
  }

  async function confirmDelete() {
    await deleteCustomer(customer.id) // fails with 409 if the customer has sales or rentals
    navigate('/customers', { replace: true })
  }

  return (
    <>
      <Link to={`/customers/${customer.id}/edit`} className="btn">
        <Pencil size={16} />
        {t('Edit')}
      </Link>

      {customer.blacklisted ? (
        <button type="button" className="btn" onClick={() => setDialog('unblacklist')}>
          <ShieldCheck size={16} />
          {t('Remove from blacklist')}
        </button>
      ) : (
        <button type="button" className="btn" onClick={openBlacklist}>
          <Ban size={16} />
          {t('Blacklist')}
        </button>
      )}

      <button type="button" className="btn btn--danger" onClick={() => setDialog('delete')}>
        <Trash2 size={16} />
        {t('Delete')}
      </button>

      {dialog === 'blacklist' && (
        <ConfirmDialog
          icon={Ban}
          title={t('Blacklist this customer?')}
          message={t('{{name}} will be marked as blacklisted. Everyone will see the reason on their page.', { name: customer.fullName })}
          confirmLabel={t('Blacklist')}
          confirmDisabled={reason.trim() === ''} // the backend refuses a blacklist without a reason
          onConfirm={confirmBlacklist}
          onCancel={() => setDialog(null)}
        >
          <Textarea
            label={t('Reason *')}
            rows={3}
            maxLength={REASON_MAX}
            placeholder={t('Why is this customer being blacklisted?')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            autoFocus
          />
          <p className="confirm__count">
            {reason.length} / {REASON_MAX}
          </p>
        </ConfirmDialog>
      )}

      {dialog === 'unblacklist' && (
        <ConfirmDialog
          icon={ShieldCheck}
          tone="neutral"
          title={t('Remove from the blacklist?')}
          message={t('{{name}} will be in good standing again. The saved reason will be erased.', { name: customer.fullName })}
          confirmLabel={t('Remove')}
          onConfirm={confirmUnblacklist}
          onCancel={() => setDialog(null)}
        />
      )}

      {dialog === 'delete' && (
        <ConfirmDialog
          title={t('Delete this customer?')}
          message={t('{{name}} and their documents will be permanently removed. This cannot be undone.', { name: customer.fullName })}
          confirmLabel={t('Delete')}
          onConfirm={confirmDelete}
          onCancel={() => setDialog(null)}
        />
      )}
    </>
  )
}
