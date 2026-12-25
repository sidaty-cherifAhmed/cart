package com.carlot.car_lot.dto;

/** Search filters for customers. Every field is optional; a null field means "do not filter by this". */
public record CustomerSearchCriteria(
        String q,             // one search box: name, phone or national ID
        String name,
        String phone,
        String nationalId,
        Boolean blacklisted   // true = only blacklisted, false = only not blacklisted, null = both
) {
}
