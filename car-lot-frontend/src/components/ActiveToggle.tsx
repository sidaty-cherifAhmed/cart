// The "Deactivate" / "Activate" button of a staff account, with its "Are you sure?" popup.
// It decides by itself whether to show up: only the owner sees it, and never on an owner account
// (the backend refuses: "Owner accounts cannot be deactivated").
import { UserCheck, UserX } from 'lucide-react'
import { useState } from 'react'
import { setUserActive } from '../api/users'
import { useAuth } from '../auth/AuthContext'
import type { User } from '../types/user'
import ConfirmDialog from './ConfirmDialog'
import { t } from '../i18n'

interface Props {
  user: User
  onUpdated: (user: User) => void // gives the page the updated user so it refreshes
  small?: boolean // smaller button, for the cards
}

export default function ActiveToggle({ user, onUpdated, small = false }: Props) {
  const { isOwner } = useAuth()
  const [open, setOpen] = useState(false)

  if (!isOwner || user.role === 'OWNER') return null

  // If it fails, the popup stays open and shows the backend's message
  async function confirm() {
    onUpdated(await setUserActive(user.id, !user.active))
    setOpen(false)
  }

  const size = small ? ' btn--sm' : ''

  return (
    <>
      <button type="button" className={`btn${size}`} onClick={() => setOpen(true)}>
        {user.active ? <UserX size={small ? 15 : 16} /> : <UserCheck size={small ? 15 : 16} />}
        {user.active ? t('Deactivate') : t('Activate')}
      </button>

      {open && (
        <ConfirmDialog
          icon={user.active ? UserX : UserCheck}
          tone={user.active ? 'danger' : 'neutral'}
          title={user.active ? t('Deactivate this account?') : t('Activate this account?')}
          message={
            user.active
              ? t('{{name}} will not be able to log in any more. Nothing is deleted: you can activate the account again.', { name: user.fullName })
              : t('{{name}} will be able to log in again.', { name: user.fullName })
          }
          confirmLabel={user.active ? t('Deactivate') : t('Activate')}
          onConfirm={confirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  )
}
