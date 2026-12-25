package com.carlot.car_lot.utility;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;

/**
 * One calendar month as a range of days: from the first day (included) to the first day of the NEXT month (excluded).
 * Why "excluded"? A date-and-time column such as paid_at holds values like 31 Jan 18:30. "Before 1 Feb 00:00" catches
 * all of them, while "up to 31 Jan" would miss the whole last day.
 */
public record MonthRange(LocalDate start, LocalDate endExclusive) {

    public static MonthRange of(YearMonth month) {
        return new MonthRange(month.atDay(1), month.plusMonths(1).atDay(1));
    }

    public static MonthRange thisMonth(LocalDate today) {
        return of(YearMonth.from(today));
    }

    public static MonthRange lastMonth(LocalDate today) {
        return of(YearMonth.from(today).minusMonths(1));
    }

    /**
     * The first n days of this month, as a range. It never goes past the end of the month: asking for the first 31
     * days of February gives the whole of February. Used to compare "this month so far" with the SAME days of last
     * month: on the 10th, the fair comparison is days 1 to 10 of last month, not all of it.
     */
    public MonthRange firstDays(int n) {
        LocalDate end = start.plusDays(n);
        return new MonthRange(start, end.isAfter(endExclusive) ? endExclusive : end);
    }

    /** The start as a date and time (00:00), for columns such as paid_at. */
    public LocalDateTime startAt() {
        return start.atStartOfDay();
    }

    /** The end as a date and time (00:00 of the next month), for columns such as paid_at. */
    public LocalDateTime endAt() {
        return endExclusive.atStartOfDay();
    }
}
