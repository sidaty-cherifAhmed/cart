package com.carlot.car_lot.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

/** The car's photo ids in the new order: the first id becomes the cover photo. */
public record ReorderPhotosRequest(
        @NotNull(message = "photoIds is required") List<Long> photoIds
) {
}
