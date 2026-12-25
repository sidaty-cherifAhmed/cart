package com.carlot.car_lot.entity;

import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.enums.FuelType;
import com.carlot.car_lot.enums.Transmission;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cars", indexes = @Index(name = "idx_cars_status", columnList = "status"))
@Getter
@Setter
@NoArgsConstructor
public class Car {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String brand;

    @Column(nullable = false, length = 50)
    private String model;

    private Short year;

    @Column(length = 30)
    private String color;

    @Column(name = "plate_number", unique = true, length = 20)
    private String plateNumber;

    /** Chassis number (VIN), optional */
    @Column(unique = true, length = 30)
    private String vin;

    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type", length = 10)
    private FuelType fuelType;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Transmission transmission;

    @Column(name = "mileage_km")
    private Integer mileageKm;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private CarPurpose purpose;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private CarStatus status = CarStatus.AVAILABLE;

    /** Visible to the owner only */
    @Column(name = "purchase_price")
    private Long purchasePrice;

    /** Asking sale price */
    @Column(name = "asking_price")
    private Long askingPrice;

    /** Daily rental rate */
    @Column(name = "daily_rate")
    private Long dailyRate;

    @Column(name = "arrived_at", nullable = false)
    private LocalDate arrivedAt = LocalDate.now();

    @Column(columnDefinition = "TEXT")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Version
    @Column(nullable = false)
    private Integer version;

    @OneToMany(mappedBy = "car", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @BatchSize(size = 50)   // when listing many cars, load their photos in batches instead of one query per car
    private List<CarPhoto> photos = new ArrayList<>();
}
