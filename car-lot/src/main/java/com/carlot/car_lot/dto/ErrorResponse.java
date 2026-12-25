package com.carlot.car_lot.dto;

/** Standard error body returned by the API. */
public record ErrorResponse(int status, String message) {
}
