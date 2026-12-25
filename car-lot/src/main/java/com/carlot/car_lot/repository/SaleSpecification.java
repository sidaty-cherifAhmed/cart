package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Sale;
import com.carlot.car_lot.enums.PaymentTerms;
import com.carlot.car_lot.enums.SaleStatus;
import jakarta.persistence.criteria.Join;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Building blocks for sale search: one small filter per method.
 * Each filter does nothing (matches every sale) when its value is null or blank.
 */
public final class SaleSpecification {

    private SaleSpecification() {
    }

    public static Specification<Sale> hasStatus(SaleStatus status) {
        return (root, query, cb) -> status == null
                ? cb.conjunction()
                : cb.equal(root.get("status"), status);
    }

    public static Specification<Sale> hasPaymentTerms(PaymentTerms terms) {
        return (root, query, cb) -> terms == null
                ? cb.conjunction()
                : cb.equal(root.get("paymentTerms"), terms);
    }

    /** Only the sales of one car (its history: reserved, cancelled, sold). */
    public static Specification<Sale> forCar(Long carId) {
        return (root, query, cb) -> carId == null
                ? cb.conjunction()
                : cb.equal(root.get("car").get("id"), carId);
    }

    /** Only the purchases of one customer. */
    public static Specification<Sale> forCustomer(Long customerId) {
        return (root, query, cb) -> customerId == null
                ? cb.conjunction()
                : cb.equal(root.get("customer").get("id"), customerId);
    }

    /** Only the sales made by one seller. */
    public static Specification<Sale> bySeller(Long sellerId) {
        return (root, query, cb) -> sellerId == null
                ? cb.conjunction()
                : cb.equal(root.get("seller").get("id"), sellerId);
    }

    /**
     * One search box: the text appears in the customer name or phone, or in the car brand, model or plate.
     */
    public static Specification<Sale> textMatches(String text) {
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

    /** Sale price within the range; either end may be null (open range). */
    public static Specification<Sale> priceBetween(Long from, Long to) {
        return (root, query, cb) -> {
            if (from != null && to != null) {
                return cb.between(root.<Long>get("salePrice"), from, to);
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(root.<Long>get("salePrice"), from);
            }
            if (to != null) {
                return cb.lessThanOrEqualTo(root.<Long>get("salePrice"), to);
            }
            return cb.conjunction();
        };
    }

    /**
     * Reserved on one of the days in the range (both days included); either end may be null.
     * The column holds a date AND time, so the end day is turned into "before the start of the next day".
     */
    public static Specification<Sale> reservedBetween(LocalDate from, LocalDate to) {
        return (root, query, cb) -> {
            var reservedAt = root.<LocalDateTime>get("reservedAt");
            if (from != null && to != null) {
                return cb.and(
                        cb.greaterThanOrEqualTo(reservedAt, from.atStartOfDay()),
                        cb.lessThan(reservedAt, to.plusDays(1).atStartOfDay()));
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(reservedAt, from.atStartOfDay());
            }
            if (to != null) {
                return cb.lessThan(reservedAt, to.plusDays(1).atStartOfDay());
            }
            return cb.conjunction();
        };
    }
}
