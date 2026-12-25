package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.PaymentTerms;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

/**
 * Body for reserving a car for a customer.
 * The seller is not here: it is the logged-in user. The status is not here: a new sale is always RESERVED.
 */
public record SaleRequest(
        @NotNull(message = "Car is required")
        Long carId,

        @NotNull(message = "Customer is required")
        Long customerId,

        @NotNull(message = "Payment terms are required")
        PaymentTerms paymentTerms,

        // Optional: the price agreed after negotiation. If it is missing, the car's asking price is used.
        @Positive(message = "Sale price must be greater than zero")
        Long salePrice,

        // Optional, and only for INSTALLMENT sales: the date when the remaining balance must be paid.
        @FutureOrPresent(message = "Balance due date cannot be in the past")
        LocalDate balanceDueDate,

        String notes
) {
}
