package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Payment;
import com.carlot.car_lot.enums.PaymentMethod;
import com.carlot.car_lot.enums.PaymentType;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Building blocks for payment search (the cashbook): one small filter per method.
 * Each filter does nothing (matches every payment) when its value is null or blank.
 */
public final class PaymentSpecification {

    private PaymentSpecification() {
    }

    /** Only the payments of one sale. */
    public static Specification<Payment> forSale(Long saleId) {
        return (root, query, cb) -> saleId == null
                ? cb.conjunction()
                : cb.equal(root.get("sale").get("id"), saleId);
    }

    public static Specification<Payment> hasType(PaymentType type) {
        return (root, query, cb) -> type == null
                ? cb.conjunction()
                : cb.equal(root.get("type"), type);
    }

    public static Specification<Payment> hasMethod(PaymentMethod method) {
        return (root, query, cb) -> method == null
                ? cb.conjunction()
                : cb.equal(root.get("method"), method);
    }

    /** Only the payments received by one user (for example "what did Ahmed collect today"). */
    public static Specification<Payment> receivedBy(Long userId) {
        return (root, query, cb) -> userId == null
                ? cb.conjunction()
                : cb.equal(root.get("receivedBy").get("id"), userId);
    }

    /** The wallet or bank reference contains the text, ignoring case. */
    public static Specification<Payment> referenceContains(String text) {
        return (root, query, cb) -> (text == null || text.isBlank())
                ? cb.conjunction()
                : cb.like(cb.lower(root.get("reference")), "%" + text.trim().toLowerCase() + "%");
    }

    /** Amount within the range; either end may be null (open range). */
    public static Specification<Payment> amountBetween(Long from, Long to) {
        return (root, query, cb) -> {
            if (from != null && to != null) {
                return cb.between(root.<Long>get("amount"), from, to);
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(root.<Long>get("amount"), from);
            }
            if (to != null) {
                return cb.lessThanOrEqualTo(root.<Long>get("amount"), to);
            }
            return cb.conjunction();
        };
    }

    /**
     * Paid on one of the days in the range (both days included); either end may be null.
     * The column holds a date AND time, so the end day is turned into "before the start of the next day".
     */
    public static Specification<Payment> paidBetween(LocalDate from, LocalDate to) {
        return (root, query, cb) -> {
            var paidAt = root.<LocalDateTime>get("paidAt");
            if (from != null && to != null) {
                return cb.and(
                        cb.greaterThanOrEqualTo(paidAt, from.atStartOfDay()),
                        cb.lessThan(paidAt, to.plusDays(1).atStartOfDay()));
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(paidAt, from.atStartOfDay());
            }
            if (to != null) {
                return cb.lessThan(paidAt, to.plusDays(1).atStartOfDay());
            }
            return cb.conjunction();
        };
    }
}
