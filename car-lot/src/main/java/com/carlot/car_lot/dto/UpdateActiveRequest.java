package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotNull;

public record UpdateActiveRequest(
        @NotNull(message = "active is required") Boolean active
) {
}
