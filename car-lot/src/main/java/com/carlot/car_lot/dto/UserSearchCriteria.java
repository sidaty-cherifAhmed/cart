package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.Role;

/** Search filters for users. Every field is optional; a null field means "do not filter by this". */
public record UserSearchCriteria(
        String q,        // one search box: full name or phone
        Role role,
        Boolean active   // true = only active, false = only deactivated, null = both
) {
}
