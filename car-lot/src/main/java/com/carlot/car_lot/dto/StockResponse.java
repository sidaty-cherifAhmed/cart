package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;

import java.util.List;

/**
 * The stock block of the dashboard: how the cars are spread, how much the stock for sale is worth,
 * which cars have waited too long, and how busy the rental fleet is.
 */
public record StockResponse(
        long totalCars,
        List<StatusCount> byStatus,   // ALWAYS the 5 statuses, in this order: AVAILABLE, RESERVED, RENTED, MAINTENANCE, SOLD
        long availableStockValue,     // the asking prices of the available cars that are for sale
        int oldStockDays,             // what "old stock" means (from the settings), for the screen text
        long oldStockCount,           // how many available cars are older than that
        List<OldCar> oldStock,        // the oldest few of them (not all)
        FleetUsage rentalFleet
) {

    /** How many cars have one status (0 is a real value: the chart keeps the slot). */
    public record StatusCount(CarStatus status, long count) {
    }

    /** An available car that has waited too long. askingPrice is null if the car has none. */
    public record OldCar(Long id, String name, String plateNumber, CarPurpose purpose, Long askingPrice, long daysInStock) {
    }

    /**
     * The cars that can be rented (purpose RENT or BOTH, not sold) and how many of them are out right now.
     * rentedNow / rentable is the usage: always full means "buy more cars", always low means idle cars.
     */
    public record FleetUsage(long rentable, long rentedNow) {
    }
}
