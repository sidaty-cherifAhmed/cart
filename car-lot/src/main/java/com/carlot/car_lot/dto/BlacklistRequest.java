package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Body for adding a customer to the blacklist or removing them from it.
 * The rule "reason is required when blacklisting" depends on both fields, so it is checked in the service.
 */
public record BlacklistRequest(
        @NotNull(message = "blacklisted is required")
        Boolean blacklisted,

        @Size(max = 255, message = "Reason must be at most 255 characters")
        String reason
) {
}
