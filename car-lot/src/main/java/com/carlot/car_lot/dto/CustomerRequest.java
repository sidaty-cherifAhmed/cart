package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Body for creating a customer.
 * Not accepted here: blacklist fields (a new customer is never blacklisted) and ID/license photos (planned later).
 */
public record CustomerRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 100, message = "Full name must be at most 100 characters")
        String fullName,

        @NotBlank(message = "Phone is required")
        @Size(max = 20, message = "Phone must be at most 20 characters")
        String phone,

        @Size(max = 20, message = "National ID must be at most 20 characters")
        String nationalId,

        @Size(max = 30, message = "License number must be at most 30 characters")
        String licenseNumber,

        String notes
) {
}
