package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.AttentionResponse;
import com.carlot.car_lot.dto.MoneyResponse;
import com.carlot.car_lot.dto.StockResponse;
import com.carlot.car_lot.dto.TrendsResponse;
import com.carlot.car_lot.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The numbers behind the dashboard screen. Role rules are decided later; any logged-in user may call these. */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * The stock: cars by status (always the 5 statuses), the value of the stock for sale, the cars that waited
     * too long (the oldest few), and how many of the rentable cars are out now.
     */
    @GetMapping("/stock")
    public StockResponse stock() {
        return dashboardService.stock();
    }

    /**
     * The last 6 months, the oldest first: money collected, money spent, and sales completed.
     * Every month is present, with 0 when nothing happened.
     */
    @GetMapping("/trends")
    public TrendsResponse trends() {
        return dashboardService.trends();
    }

    /**
     * The money: this month against last month (collected, expenses, net), what customers owe,
     * the money collected on each day of this month, and the expenses by category.
     */
    @GetMapping("/money")
    public MoneyResponse money() {
        return dashboardService.money();
    }

    /**
     * What needs action today: late rentals, rentals waiting for payment, late installments, long reservations.
     * Each card has a count, sometimes an amount of money, and how many days the worst one has waited.
     */
    @GetMapping("/attention")
    public AttentionResponse attention() {
        return dashboardService.attention();
    }
}
