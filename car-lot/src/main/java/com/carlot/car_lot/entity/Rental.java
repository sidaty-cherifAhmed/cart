package com.carlot.car_lot.entity;

import com.carlot.car_lot.enums.RentalStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Duration;
import java.time.LocalDateTime;

/**
 * Car rentals.
 * DB constraint: one ACTIVE rental per car (uq_rentals_car_active), implemented in MySQL
 * via a generated column active_car_id + UNIQUE (see V1__init.sql).
 */
@Entity
@Table(name = "rentals", indexes = {
        @Index(name = "idx_rentals_customer", columnList = "customer_id"),
        @Index(name = "idx_rentals_status_return", columnList = "status, expected_return_at")
})
@Getter
@Setter
@NoArgsConstructor
public class Rental {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id", nullable = false)
    private Car car;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "opened_by", nullable = false)
    private User openedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by")
    private User closedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private RentalStatus status = RentalStatus.ACTIVE;

    @Column(name = "start_at", nullable = false)
    private LocalDateTime startAt;

    @Column(name = "expected_return_at", nullable = false)
    private LocalDateTime expectedReturnAt;

    @Column(name = "actual_return_at")
    private LocalDateTime actualReturnAt;

    /** Copied from the car at contract time */
    @Column(name = "daily_rate", nullable = false)
    private Long dailyRate;

    @Column(nullable = false)
    private Long deposit = 0L;

    @Column(name = "start_mileage_km", nullable = false)
    private Integer startMileageKm;

    @Column(name = "end_mileage_km")
    private Integer endMileageKm;

    @Column(name = "start_fuel_percent")
    private Short startFuelPercent;

    @Column(name = "end_fuel_percent")
    private Short endFuelPercent;

    @Column(name = "damage_notes", columnDefinition = "TEXT")
    private String damageNotes;

    @Column(name = "damage_amount", nullable = false)
    private Long damageAmount = 0L;

    @Column(name = "fuel_charge", nullable = false)
    private Long fuelCharge = 0L;

    /** Calculated on return */
    @Column(name = "total_amount")
    private Long totalAmount;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * The number of rental days: every STARTED 24 hours counts as a day, with a minimum of 1 day.
     * Examples: 2 hours = 1 day, exactly 24 hours = 1 day, 24 hours and 1 minute = 2 days.
     */
    public static long countDays(LocalDateTime start, LocalDateTime end) {
        long seconds = Duration.between(start, end).getSeconds();
        long days = (seconds + SECONDS_PER_DAY - 1) / SECONDS_PER_DAY;   // divide and round up
        return Math.max(1, days);
    }

    private static final long SECONDS_PER_DAY = 24 * 60 * 60;
}
