package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 100, message = "Full name must be at most 100 characters")
        String fullName,

        @NotBlank(message = "Phone is required")
        @Size(max = 20, message = "Phone must be at most 20 characters")
        String phone,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 72, message = "Password must be between 6 and 72 characters")  // 72 = BCrypt limit
        String password,

        // Optional. Must be one of the values of the Role enum. If it is missing, the service uses WORKER.
        Role role
) {
}
