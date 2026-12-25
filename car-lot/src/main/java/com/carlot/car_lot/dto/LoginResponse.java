package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.Role;

public record LoginResponse(String token, Role role) {
}
