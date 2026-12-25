package com.carlot.car_lot.service;

import com.carlot.car_lot.dto.ChangePasswordRequest;
import com.carlot.car_lot.dto.CreateUserRequest;
import com.carlot.car_lot.dto.UpdateUserRequest;
import com.carlot.car_lot.dto.UserSearchCriteria;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.Role;
import com.carlot.car_lot.exception.BadRequestException;
import com.carlot.car_lot.exception.DuplicateResourceException;
import com.carlot.car_lot.exception.ResourceNotFoundException;
import com.carlot.car_lot.repository.UserRepository;
import com.carlot.car_lot.repository.UserSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Set<String> SORTABLE_FIELDS = Set.of("createdAt", "fullName");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Creates a user with the requested role (WORKER if none is sent).
     * SECURITY: because the request can choose the role, the endpoint that calls this MUST stay owner-only.
     */
    public User createUser(CreateUserRequest request) {
        if (userRepository.existsByPhone(request.phone())) {
            throw new DuplicateResourceException("A user with this phone already exists");
        }

        User user = new User();
        user.setFullName(request.fullName());
        user.setPhone(request.phone());
        user.setPasswordHash(passwordEncoder.encode(request.password()));   // never store the raw password
        user.setRole(request.role() != null ? request.role() : Role.WORKER);
        return userRepository.save(user);
    }

    /** Finds a user by id; throws ResourceNotFoundException (404) if it does not exist. */
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    /**
     * Updates a user's name and phone. The role, password and active flag are not touched here.
     * The phone is a duplicate only if ANOTHER user already has it.
     * NOTE: the phone is inside the login token, so after a phone change that user's old token stops working
     * (the request gets a 401) and the user must log in again with the new phone.
     */
    public User update(Long id, UpdateUserRequest request) {
        User user = getById(id);

        String phone = request.phone().trim();
        if (!phone.equals(user.getPhone()) && userRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("A user with this phone already exists");
        }

        user.setFullName(request.fullName().trim());
        user.setPhone(phone);

        try {
            return userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            // Two requests can pass the check above at the same moment; the database unique constraint stops the second.
            throw new DuplicateResourceException("A user with this phone already exists");
        }
    }

    /**
     * Lets a logged-in user change his OWN password. He must give the current one.
     * A wrong current password gives 400, not 401: he is logged in, so a 401 would make the app send him to the
     * login page for a simple typing mistake.
     */
    public void changeOwnPassword(String phone, ChangePasswordRequest request) {
        User user = userRepository.findByPhone(phone).orElseThrow();

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new BadRequestException("New password must be different from the current one");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));   // never store the raw password
        userRepository.save(user);
    }

    /**
     * Sets a new password for a worker who forgot his. Owner accounts are refused here: an owner changes his own
     * password with the current one, so this route can never be used to take over the owner account.
     */
    public void resetPassword(Long id, String newPassword) {
        User user = getById(id);

        if (user.getRole() == Role.OWNER) {
            throw new BadRequestException("An owner password cannot be reset here. Use the change-password endpoint.");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));   // never store the raw password
        userRepository.save(user);
    }

    /** Searches users with optional filters, one page at a time. Sorting is limited to a fixed list of fields. */
    public Page<User> search(UserSearchCriteria c, int page, int size, String sortBy, Sort.Direction direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Cannot sort by '" + sortBy + "'. Allowed: " + SORTABLE_FIELDS);
        }
        if (page < 0) {
            throw new BadRequestException("Page cannot be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }

        Specification<User> spec = Specification
                .where(UserSpecification.textMatches(c.q()))
                .and(UserSpecification.hasRole(c.role()))
                .and(UserSpecification.isActive(c.active()));

        // The id is a second sort key so users with an equal value keep a stable order between pages.
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        return userRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    /**
     * Activates or deactivates a user. Rules, so the system can never be locked out:
     * - nobody can deactivate his own account;
     * - at least one active owner must always remain.
     * actingPhone is the phone of the logged-in user who makes the request.
     */
    public User setActive(Long id, boolean active, String actingPhone) {
        User user = getById(id);

        if (!active) {
            if (user.getPhone().equals(actingPhone)) {
                throw new BadRequestException("You cannot deactivate your own account");
            }
            // Deactivating an active owner: another active owner must exist.
            if (user.getRole() == Role.OWNER && user.isActive()
                    && userRepository.countByRoleAndActiveTrue(Role.OWNER) <= 1) {
                throw new BadRequestException("At least one active owner must remain");
            }
        }

        user.setActive(active);
        return userRepository.save(user);
    }
}
