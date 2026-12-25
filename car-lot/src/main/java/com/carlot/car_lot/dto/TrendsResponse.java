package com.carlot.car_lot.dto;

import java.util.List;

/**
 * The trends block of the dashboard: the last 6 months, the oldest first, the current month last.
 * Every month is always there, with 0 when nothing happened, so the charts never skip a month.
 */
public record TrendsResponse(List<MonthPoint> months) {

    /**
     * One month.
     * month     = "2026-11" (year and month)
     * collected = the money really received that month (payments minus refunds)
     * expenses  = the money spent that month
     * sales     = how many sales were completed that month
     */
    public record MonthPoint(String month, long collected, long expenses, long sales) {
    }
}
