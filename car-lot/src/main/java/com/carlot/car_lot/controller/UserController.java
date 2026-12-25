package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.ChangePasswordRequest;
import com.carlot.car_lot.dto.CreateUserRequest;
import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.dto.ResetPasswordRequest;
import com.carlot.car_lot.dto.UpdateActiveRequest;
import com.carlot.car_lot.dto.UpdateUserRequest;
import com.carlot.car_lot.dto.UserResponse;
import com.carlot.car_lot.dto.UserSearchCriteria;
import com.carlot.car_lot.enums.Role;
import com.carlot.car_lot.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * Owner only: adds a new user with the given role (WORKER if "role" is not sent).
     * Keep the owner-only rule here: the request chooses the role, so without it anyone could create an owner.
     */
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return UserResponse.from(userService.createUser(request));
    }

    /** Returns one user by id. Role rules are decided later; any logged-in user may call this. */
    @GetMapping("/{id}")
    public UserResponse getById(@PathVariable Long id) {
        return UserResponse.from(userService.getById(id));
    }

    /**
     * The logged-in user changes his own password. Body: {"currentPassword": "...", "newPassword": "..."}
     * Any logged-in user may call this; he can only change his own password because the user comes from the token.
     */
    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeOwnPassword(@Valid @RequestBody ChangePasswordRequest request,
                                  @AuthenticationPrincipal UserDetails principal) {
        userService.changeOwnPassword(principal.getUsername(), request);   // username = phone in our system
    }

    /**
     * Sets a new password for a worker who forgot his. Body: {"newPassword": "..."}
     * Role rules are decided later (this one must be owner only). Owner accounts are always refused here.
     */
    @PatchMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@PathVariable Long id, @Valid @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(id, request.newPassword());
    }

    /**
     * Edits a user's name and phone (send both). Role rules are decided later.
     * If the phone changes, that user's old token stops working and he must log in again.
     */
    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request) {
        return UserResponse.from(userService.update(id, request));
    }

    /**
     * Searches users. All parameters are optional, for example:
     * /api/users?q=ahmed&role=WORKER&active=true&page=0&size=20&sortBy=fullName&direction=ASC
     * Role rules are decided later; any logged-in user may call this.
     */
    @GetMapping
    public PageResponse<UserResponse> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        UserSearchCriteria criteria = new UserSearchCriteria(q, role, active);
        return PageResponse.of(userService.search(criteria, page, size, sortBy, direction), UserResponse::from);
    }

    /** Owner only: activates or deactivates a user (not yourself). Body: {"active": false} */
    @PatchMapping("/{id}/active")
    @PreAuthorize("hasRole('OWNER')")
    public UserResponse setActive(@PathVariable Long id,
                                  @Valid @RequestBody UpdateActiveRequest request,
                                  @AuthenticationPrincipal UserDetails principal) {
        return UserResponse.from(userService.setActive(id, request.active(), principal.getUsername()));
    }
}
