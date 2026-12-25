package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.CloseRentalRequest;
import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.dto.RentalRequest;
import com.carlot.car_lot.dto.RentalResponse;
import com.carlot.car_lot.dto.RentalSearchCriteria;
import com.carlot.car_lot.dto.ReturnRentalRequest;
import com.carlot.car_lot.dto.UpdateRentalRequest;
import com.carlot.car_lot.mapper.RentalMapper;
import com.carlot.car_lot.service.RentalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/rentals")
@RequiredArgsConstructor
public class RentalController {

    private final RentalService rentalService;
    private final RentalMapper rentalMapper;

    /** Opens a rental: a customer takes a car. Role rules are decided later; any logged-in user may call this. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RentalResponse open(@Valid @RequestBody RentalRequest request,
                               @AuthenticationPrincipal UserDetails principal) {
        return rentalMapper.toResponse(rentalService.open(request, principal.getUsername()));   // username = phone
    }

    /**
     * Closes a rental: allowed only when the car was returned and the rental is fully paid (remaining = 0).
     * The car is released. The body is optional: {"needsMaintenance": true} sends the car to MAINTENANCE,
     * otherwise it is AVAILABLE again. Role rules are decided later.
     */
    @PatchMapping("/{id}/close")
    public RentalResponse close(@PathVariable Long id,
                                @RequestBody(required = false) CloseRentalRequest request,
                                @AuthenticationPrincipal UserDetails principal) {
        boolean needsMaintenance = request != null && Boolean.TRUE.equals(request.needsMaintenance());
        return rentalMapper.toResponse(rentalService.close(id, needsMaintenance, principal.getUsername()));
    }

    /**
     * Cancels an active rental whose car was not returned yet: the car becomes AVAILABLE again. No body is needed.
     * Role rules are decided later. After the return, a rental cannot be cancelled: it must be paid and closed.
     */
    @PatchMapping("/{id}/cancel")
    public RentalResponse cancel(@PathVariable Long id) {
        return rentalMapper.toResponse(rentalService.cancel(id));
    }

    /**
     * The car comes back: send what the staff found. The system counts the real days and saves the total.
     * The rental stays active until the customer has paid and it is closed. Role rules are decided later.
     */
    @PatchMapping("/{id}/return")
    public RentalResponse returnCar(@PathVariable Long id, @Valid @RequestBody ReturnRentalRequest request) {
        return rentalMapper.toResponse(rentalService.returnCar(id, request));
    }

    /**
     * Changes the expected return time and the notes of an active rental (full replacement: send both).
     * The car, the customer, the start time and the rate cannot be changed here. Role rules are decided later.
     */
    @PutMapping("/{id}")
    public RentalResponse update(@PathVariable Long id, @Valid @RequestBody UpdateRentalRequest request) {
        return rentalMapper.toResponse(rentalService.update(id, request));
    }

    /**
     * Searches rentals. All parameters are optional, for example:
     * /api/rentals?status=ACTIVE&overdue=true   (the cars that should already be back)
     * /api/rentals?unpaid=true                  (returned, but not fully paid)
     * /api/rentals?carId=2&startedFrom=2026-11-01&startedTo=2026-11-30&sortBy=totalAmount&direction=DESC
     * Dates are written as yyyy-MM-dd. Role rules are decided later.
     */
    @GetMapping
    public PageResponse<RentalResponse> search(
            RentalSearchCriteria criteria,   // the filters, read from the URL query
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "startAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        return rentalMapper.toPage(rentalService.search(criteria, page, size, sortBy, direction));
    }

    /** Returns one rental by id. Role rules are decided later; any logged-in user may call this. */
    @GetMapping("/{id}")
    public RentalResponse getById(@PathVariable Long id) {
        return rentalMapper.toResponse(rentalService.getById(id));
    }
}
