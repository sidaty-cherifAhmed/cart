package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.Role;

/** Safe view of a user: never includes the password hash. */
public record UserResponse(Long id, String fullName, String phone, Role role, boolean active) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getPhone(),
                user.getRole(), user.isActive());
    }
}
