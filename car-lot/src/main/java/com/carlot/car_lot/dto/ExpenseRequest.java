package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.ExpenseCategory;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Body for creating and updating an expense.
 * The creator is not here: it is taken from the login token.
 */
public record ExpenseRequest(
        @NotNull(message = "Car is required")
        Long carId,

        @NotNull(message = "Category is required")
        ExpenseCategory category,

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be greater than zero")
        Long amount,

        // Optional: if it is missing, today is used. A date in the future is refused (it is probably a typing mistake).
        @PastOrPresent(message = "Date cannot be in the future")
        LocalDate spentAt,

        @Size(max = 255, message = "Description must be at most 255 characters")
        String description
) {
}
