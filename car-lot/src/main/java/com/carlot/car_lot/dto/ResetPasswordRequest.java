package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body for setting a new password for another user (for example, a worker who forgot his password). */
public record ResetPasswordRequest(
        @NotBlank(message = "New password is required")
        @Size(min = 6, max = 72, message = "New password must be between 6 and 72 characters")  // 72 = BCrypt limit
        String newPassword
) {
}
