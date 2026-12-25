package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.ExpenseCategory;

import java.time.LocalDate;
import java.util.List;

/**
 * The money block of the dashboard: the numbers of this month, set against last month.
 * "Collected" is the money really received: all payments minus the refunds, by the day it was paid.
 * "Net" is collected minus expenses (the cash view).
 */
public record MoneyResponse(
        long collectedThisMonth,
        long collectedLastMonth,         // the whole last month
        long collectedLastMonthSoFar,    // only the first days of last month, as many as this month has had (fair change in %)
        long expensesThisMonth,
        long expensesLastMonth,          // the whole last month
        long expensesLastMonthSoFar,     // only the first days of last month, as many as this month has had
        long netThisMonth,               // collectedThisMonth - expensesThisMonth (can be negative)
        long owedToUs,                   // what customers still owe after a rental return
        List<DayAmount> collectedByDay,  // one point for EVERY day of this month up to today (0 if nothing came)
        List<CategoryAmount> expensesByCategory  // this month, the biggest first; only categories with expenses
) {

    /** The money collected on one day. */
    public record DayAmount(LocalDate date, long amount) {
    }

    /** The money spent in one expense category. */
    public record CategoryAmount(ExpenseCategory category, long amount) {
    }
}
