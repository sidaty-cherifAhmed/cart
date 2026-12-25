// Route /cars/:id/edit: the "Edit car" window, on top of the car's page.
// Photos on top, then the same form as "Add", filled with the car's current values.
// The car comes from the page under the window (see CarDetailsPage), so there is nothing to load here.
import { TriangleAlert } from 'lucide-react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import { updateCar } from '../api/cars'
import CarForm from '../components/CarForm'
import Modal from '../components/Modal'
import PhotoManager from '../components/PhotoManager'
import type { CarOutlet } from '../types/car'
import { carToFormValues, toCarRequest, type CarFormValues } from '../utils/carForm'
import { t } from '../i18n'

export default function EditCarPage() {
  const { car, replace } = useOutletContext<CarOutlet>()
  const navigate = useNavigate()
  // The Add window sends a message here when the car was saved but some photos failed to upload
  const notice = (useLocation().state as { notice?: string } | null)?.notice
  const back = `/cars/${car.id}`

  async function handleSubmit(values: CarFormValues) {
    replace(await updateCar(car.id, toCarRequest(values))) // the page under the window shows the new values
    navigate(back)
  }

  return (
    <Modal title={t('Edit car')} subtitle={`${car.brand} ${car.model}`} closeTo={back} size="lg">
      {notice && (
        <p className="alert" role="alert" style={{ marginBottom: 16 }}>
          <TriangleAlert size={18} />
          {notice}
        </p>
      )}

      <div style={{ display: 'grid', gap: 16 }}>
        {/* Photos save on their own; the new list goes to the page under the window so it stays in sync */}
        <PhotoManager carId={car.id} photos={car.photos} onChange={(photos) => replace({ ...car, photos })} />

        <CarForm initial={carToFormValues(car)} submitLabel="Save changes" cancelTo={back} onSubmit={handleSubmit} />
      </div>
    </Modal>
  )
}
