// The frame around every logged-in page. Three layouts, switched by the CSS:
//  - phone (< 700px):   slim top bar (with log out) + tab bar at the bottom (with a raised "Add" button)
//  - tablet (700-1099): narrow dark rail with icons only
//  - desktop (1100+):   full dark sidebar with sections and the user card
import {
  Car,
  CarFront,
  CirclePlus,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Landmark,
  Receipt,
  ShoppingBag,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { label } from '../utils/car'
import LanguageSwitch from './LanguageSwitch'
import './AppLayout.css'
import { t } from '../i18n'

function Logo() {
  return (
    <div className="logo">
      <span className="logo__mark">
        <CarFront size={20} />
      </span>
      <span className="logo__text">{t('Car Lot')}</span>
    </div>
  )
}

export default function AppLayout() {
  const { session, me, isOwner, logout } = useAuth()
  const { pathname } = useLocation()

  // "/cars/new" also starts with "/cars", but only "Add car" should light up there
  const onAddPage = pathname === '/cars/new'
  const onAddCustomerPage = pathname === '/customers/new'
  const onAddWorkerPage = pathname === '/team/new'
  const onAddExpensePage = pathname === '/expenses/new'
  const onNewSalePage = pathname === '/sales/new'
  const onNewRentalPage = pathname === '/rentals/new'
  // The "+" button on the phone adds whatever you are looking at: a customer in the customers section,
  // a worker in the team section (owner only), an expense in the expenses section, a sale in the sales section
  // (and in the payments page, which is part of it), a rental in the rentals section, a car everywhere else
  const inCustomers = pathname.startsWith('/customers')
  const inTeam = pathname.startsWith('/team') && isOwner
  const inExpenses = pathname.startsWith('/expenses')
  const inSales = pathname.startsWith('/sales') || pathname.startsWith('/payments')
  const inRentals = pathname.startsWith('/rentals')
  const addLink = inCustomers
    ? '/customers/new'
    : inTeam
      ? '/team/new'
      : inExpenses
        ? '/expenses/new'
        : inSales
          ? '/sales/new'
          : inRentals
            ? '/rentals/new'
            : '/cars/new'
  const addActive = inCustomers
    ? onAddCustomerPage
    : inTeam
      ? onAddWorkerPage
      : inExpenses
        ? onAddExpensePage
        : inSales
          ? onNewSalePage
          : inRentals
            ? onNewRentalPage
            : onAddPage
  const rentalsClass = ({ isActive }: { isActive: boolean }) => (isActive && !onNewRentalPage ? 'active' : '')
  const customersClass = ({ isActive }: { isActive: boolean }) => (isActive && !onAddCustomerPage ? 'active' : '')
  const teamClass = ({ isActive }: { isActive: boolean }) => (isActive && !onAddWorkerPage ? 'active' : '')
  const expensesClass = ({ isActive }: { isActive: boolean }) => (isActive && !onAddExpensePage ? 'active' : '')
  const salesClass = ({ isActive }: { isActive: boolean }) => (isActive && !onNewSalePage ? 'active' : '')
  const carsClass = ({ isActive }: { isActive: boolean }) => (isActive && !onAddPage ? 'active' : '')
  const plainClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')

  const role = session ? label(session.role) : ''
  // Before the server tells us the name, the menu shows the role
  const name = me?.fullName ?? role

  return (
    <div className="shell">
      {/* ===== Phone: top bar ===== */}
      <header className="topbar">
        <Logo />
        <div className="topbar__right">
          <LanguageSwitch />
          {/* Expenses and the team lost their places in the tab bar to Sales and Rentals */}
          <NavLink to="/expenses" className={({ isActive }) => `topbar__link${isActive ? ' active' : ''}`} aria-label={t('Expenses')}>
            <Receipt size={20} />
          </NavLink>
          <NavLink to="/team" className={({ isActive }) => `topbar__link${isActive ? ' active' : ''}`} aria-label={t('Team')}>
            <UserCog size={20} />
          </NavLink>
          <NavLink to="/account" className="avatar" aria-label={t('My account ({{name}})', { name })}>
            {name.charAt(0).toUpperCase()}
          </NavLink>
          <button type="button" className="topbar__logout" onClick={logout} aria-label={t('Log out')}>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* ===== Tablet + desktop: sidebar ===== */}
      <aside className="side">
        <Logo />

        <nav className="side__nav" aria-label={t('Main')}>
          <p className="side__group">{t('Overview')}</p>
          <NavLink to="/" end className={plainClass} title={t('Dashboard')}>
            <LayoutDashboard size={20} />
            <span>{t('Dashboard')}</span>
          </NavLink>

          <p className="side__group">{t('Inventory')}</p>
          <NavLink to="/cars" className={carsClass} title={t('Cars')}>
            <Car size={20} />
            <span>{t('Cars')}</span>
          </NavLink>
          <NavLink to="/cars/new" end className={plainClass} title={t('Add car')}>
            <CirclePlus size={20} />
            <span>{t('Add car')}</span>
          </NavLink>

          <p className="side__group">{t('People')}</p>
          <NavLink to="/customers" className={customersClass} title={t('Customers')}>
            <Users size={20} />
            <span>{t('Customers')}</span>
          </NavLink>
          <NavLink to="/customers/new" end className={plainClass} title={t('Add customer')}>
            <UserPlus size={20} />
            <span>{t('Add customer')}</span>
          </NavLink>

          <p className="side__group">{t('Sales')}</p>
          <NavLink to="/sales" className={salesClass} title={t('Sales')}>
            <ShoppingBag size={20} />
            <span>{t('Sales')}</span>
          </NavLink>
          <NavLink to="/sales/new" end className={plainClass} title={t('New sale')}>
            <CirclePlus size={20} />
            <span>{t('New sale')}</span>
          </NavLink>
          {/* The cashbook shows every payment of the shop: the owner's page */}
          {isOwner && (
            <NavLink to="/payments" className={plainClass} title={t('Payments')}>
              <Landmark size={20} />
              <span>{t('Payments')}</span>
            </NavLink>
          )}

          <p className="side__group">{t('Rentals')}</p>
          <NavLink to="/rentals" className={rentalsClass} title={t('Rentals')}>
            <KeyRound size={20} />
            <span>{t('Rentals')}</span>
          </NavLink>
          <NavLink to="/rentals/new" end className={plainClass} title={t('New rental')}>
            <CirclePlus size={20} />
            <span>{t('New rental')}</span>
          </NavLink>

          <p className="side__group">{t('Money')}</p>
          <NavLink to="/expenses" className={expensesClass} title={t('Expenses')}>
            <Receipt size={20} />
            <span>{t('Expenses')}</span>
          </NavLink>
          <NavLink to="/expenses/new" end className={plainClass} title={t('Add expense')}>
            <CirclePlus size={20} />
            <span>{t('Add expense')}</span>
          </NavLink>

          <p className="side__group">{t('Staff')}</p>
          <NavLink to="/team" className={teamClass} title={t('Team')}>
            <UserCog size={20} />
            <span>{t('Team')}</span>
          </NavLink>
          {isOwner && (
            <NavLink to="/team/new" end className={plainClass} title={t('Add account')}>
              <UserPlus size={20} />
              <span>{t('Add account')}</span>
            </NavLink>
          )}

        </nav>

        <LanguageSwitch className="side__lang" />

        <div className="side__user">
          {/* Opens "My account" (details + change password) */}
          <NavLink to="/account" className="side__me" title={t('My account')}>
            <span className="avatar">{name.charAt(0).toUpperCase()}</span>
            <span className="side__who">
              <strong>{name}</strong>
              <small>{me ? role : t('Signed in')}</small>
            </span>
          </NavLink>
          <button type="button" onClick={logout} aria-label={t('Log out')} title={t('Log out')}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* ===== Phone: tab bar ===== */}
      <nav className="tabbar" aria-label={t('Main')}>
        <NavLink to="/" end className={plainClass}>
          <LayoutDashboard size={22} />
          {t('Home')}
        </NavLink>
        <NavLink to="/cars" className={carsClass}>
          <Car size={22} />
          {t('Cars')}
        </NavLink>
        <NavLink to="/sales" className={salesClass}>
          <ShoppingBag size={22} />
          {t('Sales')}
        </NavLink>
        <NavLink to="/rentals" className={rentalsClass}>
          <KeyRound size={22} />
          {t('Rentals')}
        </NavLink>
        <NavLink to="/customers" className={customersClass}>
          <Users size={22} />
          {t('Customers')}
        </NavLink>
        <NavLink to={addLink} end className={`tabbar__add ${addActive ? 'active' : ''}`}>
          <span className="tabbar__fab">
            <CirclePlus size={24} />
          </span>
          {t('Add')}
        </NavLink>
      </nav>

      <div className="shell__content">
        <Outlet />
      </div>
    </div>
  )
}
