package com.carlot.car_lot.dto;

/** The sum of the expenses that match a search, and how many expenses that is. */
public record ExpenseTotalResponse(long totalAmount, long count) {
}
