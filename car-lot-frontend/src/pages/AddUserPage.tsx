// Route /team/new (owner only): the "Add an account" window (worker or owner), on top of the team list.
// After saving, goes to the new account's page.
import { useNavigate } from 'react-router'
import { createUser } from '../api/users'
import Modal from '../components/Modal'
import UserForm, { type UserFormValues } from '../components/UserForm'
import { t } from '../i18n'

export default function AddUserPage() {
  const navigate = useNavigate()

  async function handleSubmit(values: UserFormValues) {
    const user = await createUser(values)
    navigate(`/team/${user.id}`)
  }

  return (
    <Modal title={t('Add an account')} subtitle={t('The person logs in with this phone and password.')} closeTo="/team">
      <UserForm mode="add" submitLabel={t('Add account')} cancelTo="/team" onSubmit={handleSubmit} />
    </Modal>
  )
}
