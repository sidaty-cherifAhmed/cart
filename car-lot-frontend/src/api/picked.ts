// The car and the customer in their short form (name and plate / phone), for the pickers and for addresses like
// /sales?carId=5 that only carry an id. Declared once here so they keep the same identity between renders.
import type { PickedCar } from '../types/expense'
import type { PickedCustomer } from '../types/sale'
import { toPickedCar } from '../utils/car'
import { toPickedCustomer } from '../utils/customer'
import { getCar } from './cars'
import { getCustomer } from './customers'

export const fetchPickedCar = (id: number): Promise<PickedCar> => getCar(id).then(toPickedCar)
export const fetchPickedCustomer = (id: number): Promise<PickedCustomer> => getCustomer(id).then(toPickedCustomer)

// What to show in a filter button until the real name has arrived
export const carPlaceholder = (id: number): PickedCar => ({ id, name: `Car #${id}`, plate: null })
export const customerPlaceholder = (id: number): PickedCustomer => ({ id, name: `Customer #${id}`, phone: '' })
