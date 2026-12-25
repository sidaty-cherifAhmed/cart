package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Car;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import org.springframework.data.jpa.domain.Specification;

/**
 * Building blocks for car search: one small filter per method.
 * Each filter does nothing (matches every car) when its value is null or blank,
 * so the search service can combine them all without checking which ones were sent.
 */
public final class CarSpecification {

    private CarSpecification() {
    }

    /** Brand contains the text, ignoring case. */
    public static Specification<Car> brandContains(String brand) {
        return (root, query, cb) -> isBlank(brand)
                ? cb.conjunction()
                : cb.like(cb.lower(root.get("brand")), like(brand));
    }

    /** Model contains the text, ignoring case. */
    public static Specification<Car> modelContains(String model) {
        return (root, query, cb) -> isBlank(model)
                ? cb.conjunction()
                : cb.like(cb.lower(root.get("model")), like(model));
    }

    /** One search box: the text appears in the brand, the model or the plate number. */
    public static Specification<Car> textMatches(String text) {
        return (root, query, cb) -> {
            if (isBlank(text)) {
                return cb.conjunction();
            }
            String pattern = like(text);
            return cb.or(
                    cb.like(cb.lower(root.get("brand")), pattern),
                    cb.like(cb.lower(root.get("model")), pattern),
                    cb.like(cb.lower(root.get("plateNumber")), pattern));
        };
    }

    public static Specification<Car> hasStatus(CarStatus status) {
        return (root, query, cb) -> status == null
                ? cb.conjunction()
                : cb.equal(root.get("status"), status);
    }

    public static Specification<Car> hasPurpose(CarPurpose purpose) {
        return (root, query, cb) -> purpose == null
                ? cb.conjunction()
                : cb.equal(root.get("purpose"), purpose);
    }

    /** Year within the range; either end may be null (open range). */
    public static Specification<Car> yearBetween(Short from, Short to) {
        return (root, query, cb) -> {
            if (from != null && to != null) {
                return cb.between(root.<Short>get("year"), from, to);
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(root.<Short>get("year"), from);
            }
            if (to != null) {
                return cb.lessThanOrEqualTo(root.<Short>get("year"), to);
            }
            return cb.conjunction();
        };
    }

    /** Asking (sale) price within the range; either end may be null (open range). */
    public static Specification<Car> askingPriceBetween(Long from, Long to) {
        return (root, query, cb) -> {
            if (from != null && to != null) {
                return cb.between(root.<Long>get("askingPrice"), from, to);
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(root.<Long>get("askingPrice"), from);
            }
            if (to != null) {
                return cb.lessThanOrEqualTo(root.<Long>get("askingPrice"), to);
            }
            return cb.conjunction();
        };
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private static String like(String value) {
        return "%" + value.trim().toLowerCase() + "%";
    }
}
