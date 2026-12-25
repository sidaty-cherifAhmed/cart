// Route /cars/new: the "Add a car" window, on top of the car list. The form has optional photos.
// The backend needs the car to exist before it accepts photos, so on submit we first save the car,
// then upload the chosen photos one by one, then go to the car's page.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { createCar, uploadCarPhoto } from '../api/cars'
import { ApiError } from '../api/client'
import CarForm from '../components/CarForm'
import Modal from '../components/Modal'
import PhotoPicker, { type PendingPhoto } from '../components/PhotoPicker'
import { toCarRequest, type CarFormValues } from '../utils/carForm'
import { t } from '../i18n'

export default function AddCarPage() {
  const navigate = useNavigate()
  const [photos, setPhotos] = useState<PendingPhoto[]>([])
  const [progress, setProgress] = useState('') // "Uploading photo 2 of 3…" while photos are being sent

  async function handleSubmit(values: CarFormValues) {
    // If this fails the form shows the reason and everything the user typed or picked is kept
    const car = await createCar(toCarRequest(values))

    // The car is saved now. A photo that fails must NOT stop the others, and we must not stay on this
    // window (pressing the button again would create the car twice), so we collect the failures.
    const failed: string[] = []
    for (const [index, photo] of photos.entries()) {
      setProgress(t('Uploading photo {{n}} of {{total}}…', { n: index + 1, total: photos.length }))
      try {
        await uploadCarPhoto(car.id, photo.file)
      } catch (e) {
        failed.push(`${photo.file.name} (${e instanceof ApiError ? e.message : t('upload failed')})`)
      }
    }

    if (failed.length === 0) {
      navigate(`/cars/${car.id}`)
    } else {
      // Open the edit window, where the photos can be added again, and say what happened
      const count = failed.length
      navigate(`/cars/${car.id}/edit`, {
        state: { notice: t('The car was saved, but {{count}} photo was not uploaded: {{list}}. You can add again below.', { count, list: failed.join(', ') }) },
      })
    }
  }

  return (
    <Modal title={t('Add a car')} subtitle={t('Fill in what you know. Photos are optional.')} closeTo="/cars" size="lg">
      <CarForm
        submitLabel={t('Add car')}
        savingLabel={progress || t('Saving…')}
        cancelTo="/cars"
        onSubmit={handleSubmit}
        topSlot={<PhotoPicker photos={photos} onChange={setPhotos} disabled={progress !== ''} />}
      />
    </Modal>
  )
}
