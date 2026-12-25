package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

/**
 * Body for changing an active rental (for example, the customer asks to keep the car 2 more days).
 * The car, the customer, the start time and the daily rate cannot be changed:
 * to change those, cancel the rental and open a new one.
 */
public record UpdateRentalRequest(
        @NotNull(message = "Expected return time is required")
        LocalDateTime expectedReturnAt,

        // Full replacement: if you send nothing, the old notes are cleared.
        String notes
) {
}
