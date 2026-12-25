package com.carlot.car_lot.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.LocalDateTime;

/**
 * Body for opening a rental: a customer takes a car.
 * The user who opens it is the logged-in user. The status is not here: a new rental is always ACTIVE.
 * There is no deposit: the customer pays after the return, for the days he really used.
 */
public record RentalRequest(
        @NotNull(message = "Car is required")
        Long carId,

        @NotNull(message = "Customer is required")
        Long customerId,

        // Optional: if it is missing, the time now is used. A time in the future is refused.
        @PastOrPresent(message = "Start time cannot be in the future")
        LocalDateTime startAt,

        @NotNull(message = "Expected return time is required")
        @Future(message = "Expected return time must be in the future")
        LocalDateTime expectedReturnAt,

        // Optional: a negotiated rate. If it is missing, the car's daily rate is used.
        @Positive(message = "Daily rate must be greater than zero")
        Long dailyRate,

        // Optional: if it is missing, the car's mileage is used (then the car must have one).
        @PositiveOrZero(message = "Start mileage cannot be negative")
        Integer startMileageKm,

        @Min(value = 0, message = "Fuel must be between 0 and 100")
        @Max(value = 100, message = "Fuel must be between 0 and 100")
        Short startFuelPercent,

        String notes
) {
}
