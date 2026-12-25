package com.carlot.car_lot.entity;

import com.carlot.car_lot.enums.PaymentMethod;
import com.carlot.car_lot.enums.PaymentType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Every incoming or outgoing amount, linked to exactly one of a sale or a rental.
 */
@Entity
@Table(name = "payments", indexes = {
        @Index(name = "idx_payments_sale", columnList = "sale_id"),
        @Index(name = "idx_payments_rental", columnList = "rental_id"),
        @Index(name = "idx_payments_paid_at", columnList = "paid_at")
})
@Getter
@Setter
@NoArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sale_id")
    private Sale sale;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rental_id")
    private Rental rental;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private PaymentType type;

    @Column(nullable = false)
    private Long amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 14)
    private PaymentMethod method;

    /** Transaction number in the mobile wallet */
    @Column(length = 50)
    private String reference;

    @Column(name = "paid_at", nullable = false)
    private LocalDateTime paidAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "received_by", nullable = false)
    private User receivedBy;

    @Column
    private String notes;

    @PrePersist
    @PreUpdate
    private void validateOwner() {
        if ((sale == null) == (rental == null)) {
            throw new IllegalStateException("Payment must be linked to exactly one of sale or rental");
        }
    }
}
