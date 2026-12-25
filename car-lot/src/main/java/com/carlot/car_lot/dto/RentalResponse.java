package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.Rental;
import com.carlot.car_lot.enums.RentalStatus;

import java.time.LocalDateTime;

/**
 * Rental data returned by the API, with a short description of the car, the customer and the staff.
 * The money fields (totalAmount, remainingAmount) are empty until the car has been returned,
 * because the total depends on the real return time, the damage and the fuel.
 */
public record RentalResponse(
        Long id,
        RentalStatus status,
        LocalDateTime startAt,
        LocalDateTime expectedReturnAt,
        LocalDateTime actualReturnAt,      // null until the car is returned
        Long dailyRate,                    // copied from the car (or negotiated) when the rental was opened
        Integer startMileageKm,
        Integer endMileageKm,              // null until returned
        Short startFuelPercent,
        Short endFuelPercent,              // null until returned
        String damageNotes,
        Long damageAmount,
        Long fuelCharge,
        Long totalAmount,                  // null until returned
        long paidAmount,                   // all payments of this rental
        Long remainingAmount,              // totalAmount minus paidAmount; null until returned
        String notes,
        LocalDateTime createdAt,
        Long carId,
        String carName,                    // for example "Hyundai Elantra"
        String carPlateNumber,
        Long customerId,
        String customerName,
        String customerPhone,
        Long openedById,
        String openedByName,
        Long closedById,                   // null until closed
        String closedByName
) {

    /** The paid amount comes from the payments table, so the caller (RentalMapper) gives it. */
    public static RentalResponse from(Rental rental, long paidAmount) {
        Long total = rental.getTotalAmount();
        return new RentalResponse(
                rental.getId(),
                rental.getStatus(),
                rental.getStartAt(),
                rental.getExpectedReturnAt(),
                rental.getActualReturnAt(),
                rental.getDailyRate(),
                rental.getStartMileageKm(),
                rental.getEndMileageKm(),
                rental.getStartFuelPercent(),
                rental.getEndFuelPercent(),
                rental.getDamageNotes(),
                rental.getDamageAmount(),
                rental.getFuelCharge(),
                total,
                paidAmount,
                total != null ? total - paidAmount : null,
                rental.getNotes(),
                rental.getCreatedAt(),
                rental.getCar().getId(),
                rental.getCar().getBrand() + " " + rental.getCar().getModel(),
                rental.getCar().getPlateNumber(),
                rental.getCustomer().getId(),
                rental.getCustomer().getFullName(),
                rental.getCustomer().getPhone(),
                rental.getOpenedBy().getId(),
                rental.getOpenedBy().getFullName(),
                rental.getClosedBy() != null ? rental.getClosedBy().getId() : null,
                rental.getClosedBy() != null ? rental.getClosedBy().getFullName() : null
        );
    }
}
