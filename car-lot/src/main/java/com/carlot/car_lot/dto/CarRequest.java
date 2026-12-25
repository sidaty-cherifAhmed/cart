package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.FuelType;
import com.carlot.car_lot.enums.Transmission;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Body for creating and updating a car.
 * Status is not here: it is set to AVAILABLE on creation and changed through its own endpoint.
 */
public record CarRequest(
        @NotBlank(message = "Brand is required")
        @Size(max = 50, message = "Brand must be at most 50 characters")
        String brand,

        @NotBlank(message = "Model is required")
        @Size(max = 50, message = "Model must be at most 50 characters")
        String model,

        @Min(value = 1950, message = "Year must be 1950 or later")
        @Max(value = 2100, message = "Year must be 2100 or earlier")
        Short year,

        @Size(max = 30, message = "Color must be at most 30 characters")
        String color,

        @Size(max = 20, message = "Plate number must be at most 20 characters")
        String plateNumber,

        @Size(max = 30, message = "VIN must be at most 30 characters")
        String vin,

        FuelType fuelType,

        Transmission transmission,

        @PositiveOrZero(message = "Mileage cannot be negative")
        Integer mileageKm,

        @NotNull(message = "Purpose is required")
        CarPurpose purpose,

        @PositiveOrZero(message = "Purchase price cannot be negative")
        Long purchasePrice,

        @PositiveOrZero(message = "Asking price cannot be negative")
        Long askingPrice,

        @PositiveOrZero(message = "Daily rate cannot be negative")
        Long dailyRate,

        LocalDate arrivedAt,

        String notes
) {
}
