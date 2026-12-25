package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.AttentionResponse;
import com.carlot.car_lot.dto.MoneyResponse;
import com.carlot.car_lot.dto.StockResponse;
import com.carlot.car_lot.dto.TrendsResponse;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.enums.ExpenseCategory;
import com.carlot.car_lot.repository.CarRepository;
import com.carlot.car_lot.repository.ExpenseRepository;
import com.carlot.car_lot.repository.PaymentRepository;
import com.carlot.car_lot.repository.RentalRepository;
import com.carlot.car_lot.repository.SaleRepository;
import com.carlot.car_lot.utility.MonthRange;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** The numbers of the dashboard. Each block of the screen has its own function. */
@Service
public class DashboardService {

    private static final int MONTHS_IN_TRENDS = 6;
    private static final int OLD_STOCK_LIST_SIZE = 5;
    private static final List<CarStatus> STATUS_ORDER = List.of(
            CarStatus.AVAILABLE, CarStatus.RESERVED, CarStatus.RENTED, CarStatus.MAINTENANCE, CarStatus.SOLD);

    private final RentalRepository rentalRepository;
    private final SaleRepository saleRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;
    private final CarRepository carRepository;
    private final int reservationDaysLimit;
    private final int oldStockDays;

    public DashboardService(RentalRepository rentalRepository,
                            SaleRepository saleRepository,
                            PaymentRepository paymentRepository,
                            ExpenseRepository expenseRepository,
                            CarRepository carRepository,
                            @Value("${app.dashboard.reservation-days-limit}") int reservationDaysLimit,
                            @Value("${app.dashboard.old-stock-days}") int oldStockDays) {
        this.rentalRepository = rentalRepository;
        this.saleRepository = saleRepository;
        this.paymentRepository = paymentRepository;
        this.expenseRepository = expenseRepository;
        this.carRepository = carRepository;
        this.reservationDaysLimit = reservationDaysLimit;
        this.oldStockDays = oldStockDays;
    }

    /**
     * The money block: this month against last month, the money owed to us, the money collected on each day of
     * this month, and where this month's expenses went. "Net" is collected minus expenses (the cash view).
     */
    public MoneyResponse money() {
        LocalDate today = LocalDate.now();
        MonthRange thisMonth = MonthRange.thisMonth(today);
        MonthRange lastMonth = MonthRange.lastMonth(today);

        long collectedThisMonth = paymentRepository.collectedBetween(thisMonth.startAt(), thisMonth.endAt());
        long collectedLastMonth = paymentRepository.collectedBetween(lastMonth.startAt(), lastMonth.endAt());
        long expensesThisMonth = expenseRepository.spentBetween(thisMonth.start(), thisMonth.endExclusive());
        long expensesLastMonth = expenseRepository.spentBetween(lastMonth.start(), lastMonth.endExclusive());

        // The fair comparison: this month so far against the SAME number of days at the start of last month
        MonthRange lastMonthSoFar = lastMonth.firstDays(today.getDayOfMonth());
        long collectedLastMonthSoFar = paymentRepository.collectedBetween(lastMonthSoFar.startAt(), lastMonthSoFar.endAt());
        long expensesLastMonthSoFar = expenseRepository.spentBetween(lastMonthSoFar.start(), lastMonthSoFar.endExclusive());

        // What customers owe after a rental return: the same number as the "waiting for payment" card
        Long owed = unpaidRentals(LocalDateTime.now()).amount();

        return new MoneyResponse(
                collectedThisMonth,
                collectedLastMonth,
                collectedLastMonthSoFar,
                expensesThisMonth,
                expensesLastMonth,
                expensesLastMonthSoFar,
                collectedThisMonth - expensesThisMonth,
                owed != null ? owed : 0L,
                collectedByDay(thisMonth, today),
                expensesByCategory(thisMonth));
    }

    /**
     * The stock block: cars by status, the value of the stock for sale, the cars that waited too long
     * (the oldest few), and how busy the rental fleet is.
     */
    public StockResponse stock() {
        LocalDate today = LocalDate.now();
        LocalDate oldBefore = today.minusDays(oldStockDays);

        // The database has rows only for statuses that have cars: always give the 5 statuses, in a fixed order
        Map<CarStatus, Long> counts = new EnumMap<>(CarStatus.class);
        for (Object[] row : carRepository.countPerStatus()) {
            counts.put((CarStatus) row[0], ((Number) row[1]).longValue());
        }
        List<StockResponse.StatusCount> byStatus = new ArrayList<>();
        long total = 0;
        for (CarStatus status : STATUS_ORDER) {
            long count = counts.getOrDefault(status, 0L);
            byStatus.add(new StockResponse.StatusCount(status, count));
            total += count;
        }

        List<StockResponse.OldCar> oldStock = carRepository.oldAvailableCars(oldBefore, PageRequest.of(0, OLD_STOCK_LIST_SIZE))
                .stream()
                .map(car -> new StockResponse.OldCar(
                        car.getId(),
                        car.getBrand() + " " + car.getModel(),
                        car.getPlateNumber(),
                        car.getPurpose(),
                        car.getAskingPrice(),
                        ChronoUnit.DAYS.between(car.getArrivedAt(), today)))
                .toList();

        return new StockResponse(
                total,
                byStatus,
                carRepository.availableStockValue(),
                oldStockDays,
                carRepository.countByStatusAndArrivedAtBefore(CarStatus.AVAILABLE, oldBefore),
                oldStock,
                new StockResponse.FleetUsage(
                        carRepository.countByPurposeInAndStatusNot(List.of(CarPurpose.RENT, CarPurpose.BOTH), CarStatus.SOLD),
                        carRepository.countByStatus(CarStatus.RENTED)));
    }

    /**
     * The last 6 months (the current one included): money collected, money spent, and sales completed.
     * The database only has rows for months where something happened, so every month is filled with 0 first.
     */
    public TrendsResponse trends() {
        YearMonth current = YearMonth.now();
        YearMonth first = current.minusMonths(MONTHS_IN_TRENDS - 1);
        MonthRange whole = new MonthRange(first.atDay(1), current.plusMonths(1).atDay(1));

        Map<YearMonth, Long> collected = perMonth(paymentRepository.collectedPerMonth(whole.startAt(), whole.endAt()));
        Map<YearMonth, Long> expenses = perMonth(expenseRepository.spentPerMonth(whole.start(), whole.endExclusive()));
        Map<YearMonth, Long> sales = perMonth(saleRepository.completedPerMonth(whole.startAt(), whole.endAt()));

        List<TrendsResponse.MonthPoint> months = new ArrayList<>();
        for (YearMonth month = first; !month.isAfter(current); month = month.plusMonths(1)) {
            months.add(new TrendsResponse.MonthPoint(
                    month.toString(),
                    collected.getOrDefault(month, 0L),
                    expenses.getOrDefault(month, 0L),
                    sales.getOrDefault(month, 0L)));
        }
        return new TrendsResponse(months);
    }

    /** Turns the rows {year, month, value} of a "per month" query into a map from the month to the value. */
    private static Map<YearMonth, Long> perMonth(List<Object[]> rows) {
        Map<YearMonth, Long> map = new HashMap<>();
        for (Object[] row : rows) {
            YearMonth month = YearMonth.of(((Number) row[0]).intValue(), ((Number) row[1]).intValue());
            map.put(month, ((Number) row[2]).longValue());
        }
        return map;
    }

    /**
     * One point for EVERY day from the first of the month to today. The database only has rows for days with
     * a payment, so the quiet days are filled with 0: otherwise the line would jump over them and lie about its shape.
     */
    private List<MoneyResponse.DayAmount> collectedByDay(MonthRange month, LocalDate today) {
        Map<LocalDate, Long> byDay = new HashMap<>();
        for (Object[] row : paymentRepository.collectedPerDay(month.startAt(), month.endAt())) {
            byDay.put(toLocalDate(row[0]), ((Number) row[1]).longValue());
        }

        List<MoneyResponse.DayAmount> points = new ArrayList<>();
        for (LocalDate day = month.start(); !day.isAfter(today); day = day.plusDays(1)) {
            points.add(new MoneyResponse.DayAmount(day, byDay.getOrDefault(day, 0L)));
        }
        return points;
    }

    /** This month's expenses by category, the biggest first (the query already sorts them). */
    private List<MoneyResponse.CategoryAmount> expensesByCategory(MonthRange month) {
        List<MoneyResponse.CategoryAmount> list = new ArrayList<>();
        for (Object[] row : expenseRepository.spentPerCategory(month.start(), month.endExclusive())) {
            list.add(new MoneyResponse.CategoryAmount((ExpenseCategory) row[0], ((Number) row[1]).longValue()));
        }
        return list;
    }

    /** A "date" column can come back as a java.time date or as an older java.sql date, depending on the driver. */
    private static LocalDate toLocalDate(Object value) {
        if (value instanceof LocalDate date) {
            return date;
        }
        if (value instanceof java.sql.Date sqlDate) {
            return sqlDate.toLocalDate();
        }
        throw new IllegalStateException("Unexpected date type from the database: " + value.getClass());
    }

    /** The "needs action today" block: four things that wait for a decision. */
    public AttentionResponse attention() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();

        return new AttentionResponse(
                overdueRentals(now),
                unpaidRentals(now),
                lateInstallments(today),
                longReservations(now),
                reservationDaysLimit);
    }

    /** Cars that should already be back. The worst one is the one that was expected the earliest. */
    private AttentionResponse.Item overdueRentals(LocalDateTime now) {
        Object[] row = rentalRepository.overdueStats(now).get(0);
        long count = (Long) row[0];
        if (count == 0) {
            return AttentionResponse.Item.none();
        }
        return new AttentionResponse.Item(count, null, daysBetween((LocalDateTime) row[1], now));
    }

    /** Cars that came back but the customer still owes money. Rentals that are fully paid are ignored. */
    private AttentionResponse.Item unpaidRentals(LocalDateTime now) {
        long count = 0;
        long owed = 0;
        LocalDateTime oldestReturn = null;

        for (Object[] row : rentalRepository.returnedRentalsRemaining()) {
            long remaining = ((Number) row[0]).longValue();
            if (remaining <= 0) {
                continue;   // fully paid, only waiting to be closed
            }
            count++;
            owed += remaining;
            LocalDateTime returnedAt = (LocalDateTime) row[1];
            if (oldestReturn == null || returnedAt.isBefore(oldestReturn)) {
                oldestReturn = returnedAt;
            }
        }

        return count == 0
                ? AttentionResponse.Item.none()
                : new AttentionResponse.Item(count, owed, daysBetween(oldestReturn, now));
    }

    /** Installment sales whose balance due date has passed and still have a balance to pay. */
    private AttentionResponse.Item lateInstallments(LocalDate today) {
        long count = 0;
        long owed = 0;
        LocalDate oldestDue = null;

        for (Object[] row : saleRepository.lateInstallments(today)) {
            long remaining = ((Number) row[0]).longValue();
            if (remaining <= 0) {
                continue;   // fully paid, only waiting to be completed
            }
            count++;
            owed += remaining;
            LocalDate due = (LocalDate) row[1];
            if (oldestDue == null || due.isBefore(oldestDue)) {
                oldestDue = due;
            }
        }

        return count == 0
                ? AttentionResponse.Item.none()
                : new AttentionResponse.Item(count, owed, ChronoUnit.DAYS.between(oldestDue, today));
    }

    /** Reservations that have blocked a car for more than the limit in the settings (7 days by default). */
    private AttentionResponse.Item longReservations(LocalDateTime now) {
        Object[] row = saleRepository.longReservations(now.minusDays(reservationDaysLimit)).get(0);
        long count = (Long) row[0];
        if (count == 0) {
            return AttentionResponse.Item.none();
        }
        return new AttentionResponse.Item(count, null, daysBetween((LocalDateTime) row[1], now));
    }

    /** Whole days from one moment to another (less than a day is 0). */
    private static long daysBetween(LocalDateTime from, LocalDateTime to) {
        return Duration.between(from, to).toDays();
    }
}
