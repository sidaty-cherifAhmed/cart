package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Body for editing a user's details.
 * Not accepted here: the role (nobody can promote a worker to owner), the password (own endpoints),
 * and the active flag (its own endpoint).
 */
public record UpdateUserRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 100, message = "Full name must be at most 100 characters")
        String fullName,

        @NotBlank(message = "Phone is required")
        @Size(max = 20, message = "Phone must be at most 20 characters")
        String phone
) {
}
