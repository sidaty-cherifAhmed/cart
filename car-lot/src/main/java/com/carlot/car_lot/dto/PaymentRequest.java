package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.PaymentMethod;
import com.carlot.car_lot.enums.PaymentType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

/**
 * Body for recording one payment (or refund). The sale is in the URL, and the receiver is the logged-in user.
 * A payment is never edited or deleted afterwards: a mistake is fixed with a REFUND.
 */
public record PaymentRequest(
        @NotNull(message = "Type is required")
        PaymentType type,

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be greater than zero")
        Long amount,

        @NotNull(message = "Method is required")
        PaymentMethod method,

        // The transaction number from the wallet app or the bank. Typed by the person, never generated.
        // Rule (checked in the service, because it depends on the method): none for CASH,
        // required for BANKILY, MASRVI, SEDAD and BANK_TRANSFER, optional for OTHER.
        @Size(max = 50, message = "Reference must be at most 50 characters")
        String reference,

        // Optional: if it is missing, the time now is used. A time in the future is refused.
        @PastOrPresent(message = "Payment time cannot be in the future")
        LocalDateTime paidAt,

        @Size(max = 255, message = "Notes must be at most 255 characters")
        String notes
) {
}
