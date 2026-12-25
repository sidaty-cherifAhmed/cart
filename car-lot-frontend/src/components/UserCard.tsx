// One staff account as a card: initials avatar, name, phone, role and whether the account is active.
// The top part (avatar, name, phone) links to the account page. `actions` is a slot for buttons
// (activate / deactivate, owner only): the Team page decides what to pass.
import { Crown, Phone, User as UserIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { User } from '../types/user'
import { initials } from '../utils/text'
import './UserCard.css'
import { t } from '../i18n'

interface Props {
  user: User
  actions?: ReactNode
}

export default function UserCard({ user, actions }: Props) {
  const isOwner = user.role === 'OWNER'

  return (
    <article className={`user-card${user.active ? '' : ' is-inactive'}`}>
      {/* The top part opens the account page. The buttons below are separate, so they never sit inside the link. */}
      <Link to={`/team/${user.id}`} className="user-card__top">
        <span className="user-card__avatar" aria-hidden="true">
          {initials(user.fullName)}
        </span>

        <div className="user-card__who">
          <h3>{user.fullName}</h3>
          <p>
            <Phone size={14} />
            {user.phone}
          </p>
        </div>
      </Link>

      <div className="user-card__tags">
        {/* The owner is the one filled tag: it is the one account that cannot be switched off */}
        <span className={`user-card__role${isOwner ? ' is-owner' : ''}`}>
          {isOwner ? <Crown size={13} /> : <UserIcon size={13} />}
          {isOwner ? t('Owner') : t('Worker')}
        </span>

        <span className={`user-card__status ${user.active ? 'is-active' : 'is-off'}`}>
          <i aria-hidden="true" />
          {user.active ? t('Active') : t('Inactive')}
        </span>
      </div>

      {actions && <div className="user-card__actions">{actions}</div>}
    </article>
  )
}
