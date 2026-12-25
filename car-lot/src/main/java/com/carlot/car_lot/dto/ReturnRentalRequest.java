package com.carlot.car_lot.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.LocalDateTime;

/**
 * Body for the return of a rented car: the staff checks the car and sends what they found.
 * The system counts the real days and saves the total. The customer pays that total afterwards.
 * The car is released later, when the rental is closed (see the close request).
 */
public record ReturnRentalRequest(
        // Optional: if it is missing, the time now is used. A time in the future is refused.
        @PastOrPresent(message = "Return time cannot be in the future")
        LocalDateTime returnedAt,

        // The mileage shown on the car now. It cannot be lower than the start mileage (checked in the service).
        @NotNull(message = "End mileage is required")
        @PositiveOrZero(message = "End mileage cannot be negative")
        Integer endMileageKm,

        @Min(value = 0, message = "Fuel must be between 0 and 100")
        @Max(value = 100, message = "Fuel must be between 0 and 100")
        Short endFuelPercent,

        String damageNotes,

        // Optional: the price of the damage. If it is missing, it is 0.
        @PositiveOrZero(message = "Damage amount cannot be negative")
        Long damageAmount,

        // Optional: the charge for missing fuel. If it is missing, it is 0.
        @PositiveOrZero(message = "Fuel charge cannot be negative")
        Long fuelCharge
) {
}
