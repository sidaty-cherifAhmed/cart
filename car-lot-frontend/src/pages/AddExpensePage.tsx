// Route /expenses/new: the "Add an expense" window, on top of the expenses list.
// If the list is showing one car (/expenses/new?carId=5), that car is already chosen in the form.
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router'
import { getCar } from '../api/cars'
import { createExpense } from '../api/expenses'
import ExpenseForm from '../components/ExpenseForm'
import Modal from '../components/Modal'
import type { ExpenseOutlet, ExpenseRequest, PickedCar } from '../types/expense'
import { emptyExpenseForm } from '../utils/expenseForm'
import { t } from '../i18n'

export default function AddExpensePage() {
  const { reload } = useOutletContext<ExpenseOutlet>()
  const navigate = useNavigate()
  const { search } = useLocation() // keeps "?carId=5" when we go back to the list
  const carId = Number(useSearchParams()[0].get('carId')) || null

  // The car named in the address, once we know its name. Until then the form is not drawn
  // (its starting values are read once, so it must wait for the car).
  const [car, setCar] = useState<PickedCar | null | undefined>(carId ? undefined : null)
  useEffect(() => {
    if (!carId) return
    let ignore = false
    getCar(carId)
      .then((c) => !ignore && setCar({ id: c.id, name: `${c.brand} ${c.model}`, plate: c.plateNumber }))
      .catch(() => !ignore && setCar(null)) // a wrong id in the address: just let the person choose
    return () => {
      ignore = true
    }
  }, [carId])

  const back = `/expenses${search}`

  async function handleSubmit(request: ExpenseRequest) {
    await createExpense(request)
    reload()
    navigate(back)
  }

  return (
    <Modal title={t('Add an expense')} subtitle={t('Money spent on a car: repairs, papers, a wash…')} closeTo={back}>
      {car !== undefined && (
        <ExpenseForm initial={emptyExpenseForm(car)} submitLabel={t('Add expense')} cancelTo={back} onSubmit={handleSubmit} />
      )}
    </Modal>
  )
}
