package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Payment;
import com.carlot.car_lot.entity.Rental;
import com.carlot.car_lot.enums.PaymentType;
import com.carlot.car_lot.enums.RentalStatus;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Building blocks for rental search: one small filter per method.
 * Each filter does nothing (matches every rental) when its value is null, blank, or false.
 */
public final class RentalSpecification {

    private RentalSpecification() {
    }

    public static Specification<Rental> hasStatus(RentalStatus status) {
        return (root, query, cb) -> status == null
                ? cb.conjunction()
                : cb.equal(root.get("status"), status);
    }

    /** Only the rentals of one car (its rental history). */
    public static Specification<Rental> forCar(Long carId) {
        return (root, query, cb) -> carId == null
                ? cb.conjunction()
                : cb.equal(root.get("car").get("id"), carId);
    }

    /** Only the rentals of one customer. */
    public static Specification<Rental> forCustomer(Long customerId) {
        return (root, query, cb) -> customerId == null
                ? cb.conjunction()
                : cb.equal(root.get("customer").get("id"), customerId);
    }

    /** One search box: the text appears in the customer name or phone, or in the car brand, model or plate. */
    public static Specification<Rental> textMatches(String text) {
        return (root, query, cb) -> {
            if (text == null || text.isBlank()) {
                return cb.conjunction();
            }
            String pattern = "%" + text.trim().toLowerCase() + "%";
            Join<Object, Object> customer = root.join("customer");
            Join<Object, Object> car = root.join("car");
            return cb.or(
                    cb.like(cb.lower(customer.get("fullName")), pattern),
                    cb.like(customer.get("phone"), pattern),
                    cb.like(cb.lower(car.get("brand")), pattern),
                    cb.like(cb.lower(car.get("model")), pattern),
                    cb.like(cb.lower(car.get("plateNumber")), pattern));
        };
    }

    /**
     * Overdue = still out, and the expected return time has passed: ACTIVE, not returned yet, expected return
     * before now. Only "true" filters; false or null shows every rental.
     */
    public static Specification<Rental> overdue(Boolean overdue) {
        return (root, query, cb) -> !Boolean.TRUE.equals(overdue)
                ? cb.conjunction()
                : cb.and(
                        cb.equal(root.get("status"), RentalStatus.ACTIVE),
                        cb.isNull(root.get("actualReturnAt")),
                        cb.lessThan(root.<LocalDateTime>get("expectedReturnAt"), LocalDateTime.now()));
    }

    /**
     * Unpaid = the car was returned (so the total exists) but the customer has not paid all of it yet.
     * The paid amount is the sum of this rental's payments, computed by the database in a sub-query.
     * Only "true" filters; false or null shows every rental.
     */
    public static Specification<Rental> unpaid(Boolean unpaid) {
        return (root, query, cb) -> {
            if (!Boolean.TRUE.equals(unpaid)) {
                return cb.conjunction();
            }
            Subquery<Long> paid = query.subquery(Long.class);
            Root<Payment> payment = paid.from(Payment.class);
            paid.select(cb.coalesce(
                    cb.sum(cb.<Long>selectCase()
                            .when(cb.equal(payment.get("type"), PaymentType.REFUND), cb.neg(payment.<Long>get("amount")))
                            .otherwise(payment.<Long>get("amount"))),
                    0L));
            paid.where(cb.equal(payment.get("rental"), root));

            return cb.and(
                    cb.equal(root.get("status"), RentalStatus.ACTIVE),
                    cb.isNotNull(root.get("totalAmount")),
                    cb.greaterThan(root.<Long>get("totalAmount"), paid));
        };
    }

    /**
     * Started on one of the days in the range (both days included); either end may be null.
     * The column holds a date AND time, so the end day is turned into "before the start of the next day".
     */
    public static Specification<Rental> startedBetween(LocalDate from, LocalDate to) {
        return (root, query, cb) -> {
            var startAt = root.<LocalDateTime>get("startAt");
            if (from != null && to != null) {
                return cb.and(
                        cb.greaterThanOrEqualTo(startAt, from.atStartOfDay()),
                        cb.lessThan(startAt, to.plusDays(1).atStartOfDay()));
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(startAt, from.atStartOfDay());
            }
            if (to != null) {
                return cb.lessThan(startAt, to.plusDays(1).atStartOfDay());
            }
            return cb.conjunction();
        };
    }
}
