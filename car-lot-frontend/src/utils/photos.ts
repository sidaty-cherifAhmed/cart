import { t } from '../i18n'
// Rules for car photos. They are the same as the backend's (CarPhotoService, FileStorageService,
// application.properties), checked here first so the user gets an answer without waiting for the server.
export const MAX_PHOTOS = 10
export const MAX_SIZE_MB = 5
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Returns a message about the first problem found, or null when every file can be used.
// `freeSlots` = how many more photos the car can still take.
export function checkFiles(files: File[], freeSlots: number): string | null {
  if (files.length > freeSlots) {
    return t('You can add {{count}} more photo (maximum {{max}}).', { count: freeSlots, max: MAX_PHOTOS })
  }
  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) return t('“{{name}}” is not allowed. Use JPG, PNG or WEBP.', { name: file.name })
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return t('“{{name}}” is larger than {{size}} MB.', { name: file.name, size: MAX_SIZE_MB })
  }
  return null
}
