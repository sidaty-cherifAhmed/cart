// The buttons of the account page: edit, activate / deactivate, set a new password.
// Only the owner gets them (the backend would answer 403 to a worker anyway).
import { KeyRound, Pencil, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { resetWorkerPassword } from '../api/users'
import { useAuth } from '../auth/AuthContext'
import type { User } from '../types/user'
import PasswordInput from '../ui/PasswordInput'
import ActiveToggle from './ActiveToggle'
import ConfirmDialog from './ConfirmDialog'
import { t } from '../i18n'

interface Props {
  user: User
  onUpdated: (user: User) => void
  onNotice: (message: string) => void // tells the page to show a "done" message
}

export default function UserActions({ user, onUpdated, onNotice }: Props) {
  const { isOwner, me } = useAuth()
  const [resetOpen, setResetOpen] = useState(false)
  const [password, setPassword] = useState('')

  const isMe = me?.id === user.id

  function openReset() {
    setPassword('') // always start empty
    setResetOpen(true)
  }

  async function confirmReset() {
    await resetWorkerPassword(user.id, password)
    setResetOpen(false)
    onNotice(t('New password saved for {{name}}. Tell them, they can use it right away.', { name: user.fullName }))
  }

  // A worker looking at someone else's account has no buttons. Your own account always offers "My account".
  if (!isOwner && !isMe) return null

  return (
    <>
      {isOwner && (
        <Link to={`/team/${user.id}/edit`} className="btn">
          <Pencil size={16} />
          {t('Edit')}
        </Link>
      )}

      <ActiveToggle user={user} onUpdated={onUpdated} />

      {/* The backend refuses to reset an owner's password: owners change their own on the "My account" page */}
      {isOwner && user.role === 'WORKER' && (
        <button type="button" className="btn" onClick={openReset}>
          <KeyRound size={16} />
          {t('New password')}
        </button>
      )}

      {isMe && (
        <Link to="/account" className="btn">
          <UserRound size={16} />
          {t('My account')}
        </Link>
      )}

      {resetOpen && (
        <ConfirmDialog
          icon={KeyRound}
          tone="neutral"
          title={t('Set a new password')}
          message={t('Use this when {{name}} forgot the password. The old one stops working.', { name: user.fullName })}
          confirmLabel={t('Save password')}
          confirmDisabled={password.length < 6} // the backend wants 6 to 72 characters
          onConfirm={confirmReset}
          onCancel={() => setResetOpen(false)}
        >
          <PasswordInput
            label={t('New password *')}
            placeholder={t('At least 6 characters')}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
        </ConfirmDialog>
      )}
    </>
  )
}
