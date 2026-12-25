// Route /team/:id/edit (owner only): the "Edit account" window, on top of the account's page.
// The user comes from the page under the window (see UserDetailsPage), so there is nothing to load here.
import { useNavigate, useOutletContext } from 'react-router'
import { updateUser } from '../api/users'
import { useAuth } from '../auth/AuthContext'
import Modal from '../components/Modal'
import UserForm, { type UserFormValues } from '../components/UserForm'
import type { UserOutlet } from '../types/user'
import { t } from '../i18n'

export default function EditUserPage() {
  const { user, replace } = useOutletContext<UserOutlet>()
  const navigate = useNavigate()
  const { me, setMe, logout } = useAuth()
  const back = `/team/${user.id}`

  async function handleSubmit(values: UserFormValues) {
    const updated = await updateUser(user.id, { fullName: values.fullName, phone: values.phone })

    // Changing a phone kills that person's token. If it is MY phone, my own token is dead too:
    // log out now instead of failing on the next click.
    if (me?.id === user.id && updated.phone !== user.phone) {
      logout()
      return
    }
    if (me?.id === user.id) setMe(updated) // my own name changed: update the menu too
    replace(updated) // the page under the window shows the new values
    navigate(back)
  }

  return (
    <Modal title={t('Edit account')} subtitle={user.fullName} closeTo={back}>
      <UserForm
        mode="edit"
        initial={{ fullName: user.fullName, phone: user.phone, password: '', role: user.role }}
        submitLabel="Save changes"
        cancelTo={back}
        onSubmit={handleSubmit}
      />
    </Modal>
  )
}
