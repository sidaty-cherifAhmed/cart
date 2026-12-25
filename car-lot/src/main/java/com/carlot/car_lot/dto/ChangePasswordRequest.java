package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body for a user who changes his own password: he must prove he knows the current one. */
public record ChangePasswordRequest(
        @NotBlank(message = "Current password is required")
        String currentPassword,

        @NotBlank(message = "New password is required")
        @Size(min = 6, max = 72, message = "New password must be between 6 and 72 characters")  // 72 = BCrypt limit
        String newPassword
) {
}
