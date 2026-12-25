package com.carlot.car_lot.entity;

import com.carlot.car_lot.enums.ExpenseCategory;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** An expense of one car (repair, wash, papers...). Every expense must have a car. */
@Entity
@Table(name = "expenses", indexes = @Index(name = "idx_expenses_car", columnList = "car_id"))
@Getter
@Setter
@NoArgsConstructor
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id", nullable = false)
    private Car car;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 18)
    private ExpenseCategory category;

    @Column(nullable = false)
    private Long amount;

    @Column(name = "spent_at", nullable = false)
    private LocalDate spentAt = LocalDate.now();

    @Column
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
