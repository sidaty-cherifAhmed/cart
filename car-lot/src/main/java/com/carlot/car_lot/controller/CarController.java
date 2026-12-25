package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.CarRequest;
import com.carlot.car_lot.dto.CarResponse;
import com.carlot.car_lot.dto.CarSearchCriteria;
import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;
import com.carlot.car_lot.dto.UpdateCarStatusRequest;
import com.carlot.car_lot.service.CarService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cars")
@RequiredArgsConstructor
public class CarController {

    private final CarService carService;

    /** Adds a new car. Role rules are decided later; for now any logged-in user may call this. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CarResponse create(@Valid @RequestBody CarRequest request,
                              @AuthenticationPrincipal UserDetails principal) {
        return CarResponse.from(carService.create(request, principal.getUsername()));
    }

    /**
     * Searches cars. All parameters are optional, for example:
     * /api/cars?q=toyota&status=AVAILABLE&yearFrom=2015&priceTo=500000&page=0&size=20&sortBy=askingPrice&direction=ASC
     * Role rules are decided later.
     */
    @GetMapping
    public PageResponse<CarResponse> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String model,
            @RequestParam(required = false) CarStatus status,
            @RequestParam(required = false) CarPurpose purpose,
            @RequestParam(required = false) Short yearFrom,
            @RequestParam(required = false) Short yearTo,
            @RequestParam(required = false) Long priceFrom,
            @RequestParam(required = false) Long priceTo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        CarSearchCriteria criteria = new CarSearchCriteria(
                q, brand, model, status, purpose, yearFrom, yearTo, priceFrom, priceTo);
        return PageResponse.of(carService.search(criteria, page, size, sortBy, direction), CarResponse::from);
    }

    /** Returns one car by id. Role rules are decided later; any logged-in user may call this. */
    @GetMapping("/{id}")
    public CarResponse getById(@PathVariable Long id) {
        return CarResponse.from(carService.getById(id));
    }

    /** Updates a car's details (full replacement). Role rules are decided later. */
    @PutMapping("/{id}")
    public CarResponse update(@PathVariable Long id, @Valid @RequestBody CarRequest request) {
        return CarResponse.from(carService.update(id, request));
    }

    /** Permanently deletes a car. Role rules are decided later (planned: owner only). */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        carService.delete(id);
    }

    /** Moves a car between AVAILABLE and MAINTENANCE. Body: {"status": "MAINTENANCE"} */
    @PatchMapping("/{id}/status")
    public CarResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateCarStatusRequest request) {
        return CarResponse.from(carService.updateStatus(id, request.status()));
    }
}
