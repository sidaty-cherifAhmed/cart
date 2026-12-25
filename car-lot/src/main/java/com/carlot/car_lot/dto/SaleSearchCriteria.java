package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.PaymentTerms;
import com.carlot.car_lot.enums.SaleStatus;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * Search filters for sales, read straight from the URL query (for example ?status=RESERVED&carId=1).
 * Every field is optional; a null field means "do not filter by this". Dates are written as yyyy-MM-dd.
 */
public record SaleSearchCriteria(
        String q,             // one search box: customer name or phone, car brand, model or plate
        SaleStatus status,
        PaymentTerms paymentTerms,
        Long carId,
        Long customerId,
        Long sellerId,
        Long priceFrom,
        Long priceTo,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate reservedFrom,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate reservedTo
) {
}
