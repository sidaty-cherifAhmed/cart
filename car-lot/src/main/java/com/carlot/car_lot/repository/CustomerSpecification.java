package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Customer;
import org.springframework.data.jpa.domain.Specification;

/**
 * Building blocks for customer search: one small filter per method.
 * Each filter does nothing (matches every customer) when its value is null or blank,
 * so the search service can combine them all without checking which ones were sent.
 */
public final class CustomerSpecification {

    private CustomerSpecification() {
    }

    /** Full name contains the text, ignoring case. */
    public static Specification<Customer> nameContains(String name) {
        return (root, query, cb) -> isBlank(name)
                ? cb.conjunction()
                : cb.like(cb.lower(root.get("fullName")), like(name));
    }

    /** Phone contains the text, so typing only the last digits finds the customer. */
    public static Specification<Customer> phoneContains(String phone) {
        return (root, query, cb) -> isBlank(phone)
                ? cb.conjunction()
                : cb.like(root.get("phone"), like(phone));
    }

    /** National ID contains the text. */
    public static Specification<Customer> nationalIdContains(String nationalId) {
        return (root, query, cb) -> isBlank(nationalId)
                ? cb.conjunction()
                : cb.like(root.get("nationalId"), like(nationalId));
    }

    /** One search box: the text appears in the name, the phone or the national ID. */
    public static Specification<Customer> textMatches(String text) {
        return (root, query, cb) -> {
            if (isBlank(text)) {
                return cb.conjunction();
            }
            String pattern = like(text);
            return cb.or(
                    cb.like(cb.lower(root.get("fullName")), pattern),
                    cb.like(root.get("phone"), pattern),
                    cb.like(root.get("nationalId"), pattern));
        };
    }

    /** true = only blacklisted customers, false = only customers who are not, null = both. */
    public static Specification<Customer> isBlacklisted(Boolean blacklisted) {
        return (root, query, cb) -> blacklisted == null
                ? cb.conjunction()
                : cb.equal(root.get("blacklisted"), blacklisted);
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private static String like(String value) {
        return "%" + value.trim().toLowerCase() + "%";
    }
}
