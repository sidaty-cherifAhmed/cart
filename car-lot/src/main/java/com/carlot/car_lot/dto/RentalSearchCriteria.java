package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.RentalStatus;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * Search filters for rentals, read straight from the URL query (for example ?status=ACTIVE&overdue=true).
 * Every field is optional; a null field means "do not filter by this". Dates are written as yyyy-MM-dd.
 */
public record RentalSearchCriteria(
        String q,             // one search box: customer name or phone, car brand, model or plate
        RentalStatus status,
        Long carId,
        Long customerId,
        Boolean overdue,      // true = still out and past the expected return time
        Boolean unpaid,       // true = returned, but not fully paid yet
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startedFrom,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startedTo
) {
}
