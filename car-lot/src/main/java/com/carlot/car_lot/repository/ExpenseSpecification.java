package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Expense;
import com.carlot.car_lot.enums.ExpenseCategory;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

/**
 * Building blocks for expense search: one small filter per method.
 * Each filter does nothing (matches every expense) when its value is null or blank.
 */
public final class ExpenseSpecification {

    private ExpenseSpecification() {
    }

    /** Only the expenses of one car. */
    public static Specification<Expense> forCar(Long carId) {
        return (root, query, cb) -> carId == null
                ? cb.conjunction()
                : cb.equal(root.get("car").get("id"), carId);
    }

    public static Specification<Expense> hasCategory(ExpenseCategory category) {
        return (root, query, cb) -> category == null
                ? cb.conjunction()
                : cb.equal(root.get("category"), category);
    }

    /** Only the expenses recorded by one user. */
    public static Specification<Expense> createdBy(Long userId) {
        return (root, query, cb) -> userId == null
                ? cb.conjunction()
                : cb.equal(root.get("createdBy").get("id"), userId);
    }

    /** The description contains the text, ignoring case. */
    public static Specification<Expense> descriptionContains(String text) {
        return (root, query, cb) -> (text == null || text.isBlank())
                ? cb.conjunction()
                : cb.like(cb.lower(root.get("description")), "%" + text.trim().toLowerCase() + "%");
    }

    /** Spent date within the range; either end may be null (open range). */
    public static Specification<Expense> spentBetween(LocalDate from, LocalDate to) {
        return (root, query, cb) -> {
            if (from != null && to != null) {
                return cb.between(root.<LocalDate>get("spentAt"), from, to);
            }
            if (from != null) {
                return cb.greaterThanOrEqualTo(root.<LocalDate>get("spentAt"), from);
            }
            if (to != null) {
                return cb.lessThanOrEqualTo(root.<LocalDate>get("spentAt"), to);
            }
            return cb.conjunction();
        };
    }

    /** Amount within the range; either end may be null (open range). */
    public static Specification<Expense> amountBetween(Long from, Long to) {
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
}
