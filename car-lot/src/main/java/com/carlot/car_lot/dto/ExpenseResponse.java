package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.Expense;
import com.carlot.car_lot.enums.ExpenseCategory;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Expense data returned by the API, with a short description of the car and of who recorded it. */
public record ExpenseResponse(
        Long id,
        Long carId,
        String carName,          // for example "Toyota Hilux"
        String carPlateNumber,   // can be null if the car has no plate
        ExpenseCategory category,
        Long amount,
        LocalDate spentAt,
        String description,
        Long createdById,
        String createdByName,
        LocalDateTime createdAt
) {

    public static ExpenseResponse from(Expense expense) {
        return new ExpenseResponse(
                expense.getId(),
                expense.getCar().getId(),
                expense.getCar().getBrand() + " " + expense.getCar().getModel(),
                expense.getCar().getPlateNumber(),
                expense.getCategory(),
                expense.getAmount(),
                expense.getSpentAt(),
                expense.getDescription(),
                expense.getCreatedBy().getId(),
                expense.getCreatedBy().getFullName(),
                expense.getCreatedAt()
        );
    }
}
