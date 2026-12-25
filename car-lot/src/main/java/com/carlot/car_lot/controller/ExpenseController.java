package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.ExpenseRequest;
import com.carlot.car_lot.dto.ExpenseResponse;
import com.carlot.car_lot.dto.ExpenseSearchCriteria;
import com.carlot.car_lot.dto.ExpenseTotalResponse;
import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    /** Records an expense for a car. Role rules are decided later; any logged-in user may call this. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExpenseResponse create(@Valid @RequestBody ExpenseRequest request,
                                  @AuthenticationPrincipal UserDetails principal) {
        return ExpenseResponse.from(expenseService.create(request, principal.getUsername()));   // username = phone
    }

    /**
     * Updates an expense (full replacement: send every field). Role rules are decided later.
     * A missing "spentAt" keeps the old date.
     */
    @PutMapping("/{id}")
    public ExpenseResponse update(@PathVariable Long id, @Valid @RequestBody ExpenseRequest request) {
        return ExpenseResponse.from(expenseService.update(id, request));
    }

    /** Permanently deletes an expense. Role rules are decided later (a good candidate for owner only). */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        expenseService.delete(id);
    }

    /**
     * Searches expenses. All parameters are optional, for example:
     * /api/expenses?carId=1&category=REPAIR&spentFrom=2026-11-01&spentTo=2026-11-30&sortBy=amount&direction=DESC
     * Dates are written as yyyy-MM-dd. Role rules are decided later.
     */
    @GetMapping
    public PageResponse<ExpenseResponse> search(
            ExpenseSearchCriteria criteria,   // the filters, read from the URL query
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "spentAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        return PageResponse.of(expenseService.search(criteria, page, size, sortBy, direction), ExpenseResponse::from);
    }

    /**
     * The total amount (and number) of the expenses that match the same filters as the search.
     * Example: /api/expenses/total?carId=1 gives everything spent on car 1. Role rules are decided later.
     */
    @GetMapping("/total")
    public ExpenseTotalResponse total(ExpenseSearchCriteria criteria) {
        return expenseService.total(criteria);
    }

    /** Returns one expense by id. Role rules are decided later; any logged-in user may call this. */
    @GetMapping("/{id}")
    public ExpenseResponse getById(@PathVariable Long id) {
        return ExpenseResponse.from(expenseService.getById(id));
    }
}
