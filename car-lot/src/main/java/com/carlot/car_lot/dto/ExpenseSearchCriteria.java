package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.ExpenseCategory;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * Search filters for expenses, read straight from the URL query (for example ?carId=1&category=REPAIR).
 * Every field is optional; a null field means "do not filter by this". Dates are written as yyyy-MM-dd.
 */
public record ExpenseSearchCriteria(
        Long carId,
        ExpenseCategory category,
        Long createdById,
        String text,          // appears in the description
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate spentFrom,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate spentTo,
        Long amountFrom,
        Long amountTo
) {
}
