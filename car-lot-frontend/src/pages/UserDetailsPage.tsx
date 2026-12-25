// Details of one staff account, opened from the team list at /team/:id.
import {
  ArrowLeft,
  BadgeCheck,
  CircleCheck,
  Crown,
  Phone,
  RefreshCw,
  TriangleAlert,
  User as UserIcon,
  UserX,
} from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useParams } from 'react-router'
import type { UserOutlet } from '../types/user'
import UserActions from '../components/UserActions'
import { useUser } from '../hooks/useUser'
import { initials } from '../utils/text'
import './UserPages.css'
import { t } from '../i18n'

export default function UserDetailsPage() {
  const id = Number(useParams().id) // the :id from the address
  const { user, loading, error, retry, replace } = useUser(id)
  const [notice, setNotice] = useState('') // e.g. "New password saved"

  return (
    <main className="page">
      <Link to="/team" className="crumb">
        <ArrowLeft size={16} />
        {t('All team')}
      </Link>

      {loading && (
        <div className="ud-grid" aria-busy="true">
          <div className="skeleton ud-skeleton ud-skeleton--head" />
          <div className="skeleton ud-skeleton" />
        </div>
      )}

      {!loading && error && (
        <div className="card state" role="alert">
          <span className="state__icon">
            <TriangleAlert size={26} />
          </span>
          <h2>{error}</h2>
          <p>{t('The account could not be loaded.')}</p>
          <button type="button" className="btn" onClick={retry}>
            <RefreshCw size={16} />
            {t('Try again')}
          </button>
        </div>
      )}

      {!loading && user && (
        <>
          <header className="ud-head">
            <span className={`ud-avatar${user.active ? '' : ' is-off'}`} aria-hidden="true">
              {initials(user.fullName)}
            </span>
            <div className="ud-head__text">
              <h1>{user.fullName}</h1>
              <p>{user.role === 'OWNER' ? t('Owner of the car lot') : t('Worker')}</p>
            </div>
            <div className="ud-actions">
              <UserActions
                user={user}
                onUpdated={(updated) => {
                  setNotice('')
                  replace(updated)
                }}
                onNotice={setNotice}
              />
            </div>
          </header>

          {notice && (
            <p className="alert alert--ok ud-notice" role="status">
              <CircleCheck size={18} />
              {notice}
            </p>
          )}

          {!user.active && (
            <section className="ud-banner" role="status">
              <UserX size={22} />
              <div>
                <strong>{t('This account is deactivated')}</strong>
                <p>{t('{{name}} cannot log in. Activate the account to give access back.', { name: user.fullName })}</p>
              </div>
            </section>
          )}

          <div className="ud-grid">
            <section className="card ud-card">
              <h2 className="card__title">{t('Account')}</h2>
              <dl>
                <div>
                  <dt>
                    <Phone size={17} />
                    Phone (login)
                  </dt>
                  <dd>
                    {/* A real link: on a phone, one tap starts the call */}
                    <a href={`tel:${user.phone.replace(/\s+/g, '')}`}>{user.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt>
                    {user.role === 'OWNER' ? <Crown size={17} /> : <UserIcon size={17} />}
                    {t('Role')}
                  </dt>
                  <dd>{user.role === 'OWNER' ? t('Owner') : t('Worker')}</dd>
                </div>
                <div>
                  <dt>
                    <BadgeCheck size={17} />
                    {t('Status')}
                  </dt>
                  <dd>
                    <span className={`ud-status ${user.active ? 'is-active' : 'is-off'}`}>
                      <i aria-hidden="true" />
                      {user.active ? t('Active') : t('Inactive')}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          {/* The edit window (route "edit") opens here, on top of this page */}
          <Outlet context={{ user, replace } satisfies UserOutlet} />
        </>
      )}
    </main>
  )
}
