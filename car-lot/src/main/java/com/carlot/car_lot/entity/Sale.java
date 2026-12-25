package com.carlot.car_lot.entity;

import com.carlot.car_lot.enums.PaymentTerms;
import com.carlot.car_lot.enums.SaleStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Car sales: reservation with a deposit, then the sale itself.
 * DB constraint: one non-cancelled sale per car (uq_sales_car_active), implemented in MySQL
 * via a generated column active_car_id + UNIQUE (see V1__init.sql).
 */
@Entity
@Table(name = "sales", indexes = @Index(name = "idx_sales_customer", columnList = "customer_id"))
@Getter
@Setter
@NoArgsConstructor
public class Sale {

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
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private SaleStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_terms", nullable = false, length = 12)
    private PaymentTerms paymentTerms;

    /** Final price after negotiation */
    @Column(name = "sale_price", nullable = false)
    private Long salePrice;

    @Column(name = "reserved_at")
    private LocalDateTime reservedAt;

    @Column(name = "sold_at")
    private LocalDateTime soldAt;

    /** Due date for the remaining balance (installment sales) */
    @Column(name = "balance_due_date")
    private LocalDate balanceDueDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Has the customer paid enough for this sale to be (or stay) completed?
     * Rule: the sale must be FULLY paid, for cash and for installment sales alike.
     * This one rule is used when completing a sale AND when refunding a completed sale,
     * so a completed sale can never be emptied again by a refund.
     */
    public boolean isPaidEnoughToComplete(long paid) {
        return paid >= salePrice;
    }
}
