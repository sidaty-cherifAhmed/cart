package com.carlot.car_lot.dto;

/**
 * Body for closing a rental. The whole body is optional: sending nothing means the car is fine.
 * The car is released now, so this is where the staff says what happens to it.
 */
public record CloseRentalRequest(
        // true = the car goes to MAINTENANCE (for example after damage). false or missing = it is AVAILABLE again.
        Boolean needsMaintenance
) {
}
