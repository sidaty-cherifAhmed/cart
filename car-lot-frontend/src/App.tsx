import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './auth/AuthContext'
import AppLayout from './components/AppLayout'
import AddCarPage from './pages/AddCarPage'
import CarDetailsPage from './pages/CarDetailsPage'
import CarsPage from './pages/CarsPage'
import AddCustomerPage from './pages/AddCustomerPage'
import CustomerDetailsPage from './pages/CustomerDetailsPage'
import EditCustomerPage from './pages/EditCustomerPage'
import CustomersPage from './pages/CustomersPage'
import EditCarPage from './pages/EditCarPage'
import DashboardPage from './pages/DashboardPage'
import TeamPage from './pages/TeamPage'
import AddUserPage from './pages/AddUserPage'
import EditUserPage from './pages/EditUserPage'
import UserDetailsPage from './pages/UserDetailsPage'
import AccountPage from './pages/AccountPage'
import ExpensesPage from './pages/ExpensesPage'
import AddExpensePage from './pages/AddExpensePage'
import EditExpensePage from './pages/EditExpensePage'
import SalesPage from './pages/SalesPage'
import ReserveSalePage from './pages/ReserveSalePage'
import SaleDetailsPage from './pages/SaleDetailsPage'
import EditSalePage from './pages/EditSalePage'
import AddPaymentPage from './pages/AddPaymentPage'
import PaymentsPage from './pages/PaymentsPage'
import RentalsPage from './pages/RentalsPage'
import OpenRentalPage from './pages/OpenRentalPage'
import RentalDetailsPage from './pages/RentalDetailsPage'
import EditRentalPage from './pages/EditRentalPage'
import ReturnRentalPage from './pages/ReturnRentalPage'
import AddRentalPaymentPage from './pages/AddRentalPaymentPage'
import LoginPage from './pages/LoginPage'

// Shows its page only to the owner; anyone else who types the address is sent to `to`
function OwnerOnly({ children, to = '/team' }: { children: ReactNode; to?: string }) {
  const { isOwner } = useAuth()
  return isOwner ? children : <Navigate to={to} replace />
}

// Not logged in -> the login page, whatever the address is.
// Logged in -> the pages below, all inside the shared top bar (AppLayout).
function App() {
  const { isLoggedIn } = useAuth()

  if (!isLoggedIn) return <LoginPage />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        {/* Add and edit are windows (modals): they are child routes, drawn on top of the page above them.
            The page stays visible behind, and the address, back button and refresh all still work. */}
        <Route path="cars" element={<CarsPage />}>
          <Route path="new" element={<AddCarPage />} />
        </Route>
        <Route path="cars/:id" element={<CarDetailsPage />}>
          <Route path="edit" element={<EditCarPage />} />
        </Route>

        <Route path="customers" element={<CustomersPage />}>
          <Route path="new" element={<AddCustomerPage />} />
        </Route>
        <Route path="customers/:id" element={<CustomerDetailsPage />}>
          <Route path="edit" element={<EditCustomerPage />} />
        </Route>

        <Route path="expenses" element={<ExpensesPage />}>
          <Route path="new" element={<AddExpensePage />} />
          <Route path=":id/edit" element={<EditExpensePage />} />
        </Route>

        <Route path="sales" element={<SalesPage />}>
          <Route path="new" element={<ReserveSalePage />} />
        </Route>
        <Route path="sales/:id" element={<SaleDetailsPage />}>
          <Route path="edit" element={<EditSalePage />} />
          <Route path="payments/new" element={<AddPaymentPage />} />
        </Route>
        <Route path="rentals" element={<RentalsPage />}>
          <Route path="new" element={<OpenRentalPage />} />
        </Route>
        <Route path="rentals/:id" element={<RentalDetailsPage />}>
          <Route path="edit" element={<EditRentalPage />} />
          <Route path="return" element={<ReturnRentalPage />} />
          <Route path="payments/new" element={<AddRentalPaymentPage />} />
        </Route>
        {/* The cashbook (every payment of the shop) is the owner's page */}
        <Route path="payments" element={<OwnerOnly to="/sales"><PaymentsPage /></OwnerOnly>} />

        {/* Adding and editing accounts is for the owner; a worker who types the address is sent back */}
        <Route path="team" element={<TeamPage />}>
          <Route path="new" element={<OwnerOnly><AddUserPage /></OwnerOnly>} />
        </Route>
        <Route path="team/:id" element={<UserDetailsPage />}>
          <Route path="edit" element={<OwnerOnly><EditUserPage /></OwnerOnly>} />
        </Route>

        <Route path="account" element={<AccountPage />} />
        {/* Unknown address -> back to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
