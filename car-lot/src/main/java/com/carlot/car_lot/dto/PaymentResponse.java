package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.Payment;
import com.carlot.car_lot.enums.PaymentMethod;
import com.carlot.car_lot.enums.PaymentType;

import java.time.LocalDateTime;

/** Payment data returned by the API. A payment belongs to a sale OR to a rental, so one of the two ids is null. */
public record PaymentResponse(
        Long id,
        Long saleId,
        Long rentalId,
        PaymentType type,
        Long amount,
        PaymentMethod method,
        String reference,        // wallet or bank transaction number; null for cash
        LocalDateTime paidAt,
        Long receivedById,
        String receivedByName,
        String notes
) {

    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getSale() != null ? payment.getSale().getId() : null,
                payment.getRental() != null ? payment.getRental().getId() : null,
                payment.getType(),
                payment.getAmount(),
                payment.getMethod(),
                payment.getReference(),
                payment.getPaidAt(),
                payment.getReceivedBy().getId(),
                payment.getReceivedBy().getFullName(),
                payment.getNotes()
        );
    }
}
