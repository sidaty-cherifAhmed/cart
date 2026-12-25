package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.Role;
import org.springframework.data.jpa.domain.Specification;

/**
 * Building blocks for user search: one small filter per method.
 * Each filter does nothing (matches every user) when its value is null or blank.
 */
public final class UserSpecification {

    private UserSpecification() {
    }

    /** One search box: the text appears in the full name or the phone. */
    public static Specification<User> textMatches(String text) {
        return (root, query, cb) -> {
            if (text == null || text.isBlank()) {
                return cb.conjunction();
            }
            String pattern = "%" + text.trim().toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("fullName")), pattern),
                    cb.like(root.get("phone"), pattern));
        };
    }

    public static Specification<User> hasRole(Role role) {
        return (root, query, cb) -> role == null
                ? cb.conjunction()
                : cb.equal(root.get("role"), role);
    }

    /** true = only active users, false = only deactivated users, null = both. */
    public static Specification<User> isActive(Boolean active) {
        return (root, query, cb) -> active == null
                ? cb.conjunction()
                : cb.equal(root.get("active"), active);
    }
}
