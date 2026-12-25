package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.CarStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateCarStatusRequest(
        @NotNull(message = "Status is required") CarStatus status
) {
}
