package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.PaymentTerms;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

/**
 * Body for changing a reserved sale. The car and the customer cannot be changed:
 * to sell a different car, or to a different customer, cancel this sale and make a new one.
 */
public record UpdateSaleRequest(
        @NotNull(message = "Payment terms are required")
        PaymentTerms paymentTerms,

        @NotNull(message = "Sale price is required")
        @Positive(message = "Sale price must be greater than zero")
        Long salePrice,

        // Only for INSTALLMENT sales. If you send nothing, the old due date is cleared.
        @FutureOrPresent(message = "Balance due date cannot be in the past")
        LocalDate balanceDueDate,

        String notes
) {
}
