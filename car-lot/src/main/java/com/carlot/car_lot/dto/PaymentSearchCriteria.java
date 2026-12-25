package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.PaymentMethod;
import com.carlot.car_lot.enums.PaymentType;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * Search filters for payments, read straight from the URL query (for example ?method=CASH&paidFrom=2026-11-21).
 * Every field is optional; a null field means "do not filter by this". Dates are written as yyyy-MM-dd.
 */
public record PaymentSearchCriteria(
        Long saleId,
        PaymentType type,
        PaymentMethod method,
        Long receivedById,
        String reference,     // part of the wallet or bank transaction number
        Long amountFrom,
        Long amountTo,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paidFrom,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paidTo
) {
}
