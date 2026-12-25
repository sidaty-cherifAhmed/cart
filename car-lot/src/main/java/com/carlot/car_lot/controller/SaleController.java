package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.dto.SaleRequest;
import com.carlot.car_lot.dto.SaleResponse;
import com.carlot.car_lot.dto.SaleSearchCriteria;
import com.carlot.car_lot.dto.UpdateSaleRequest;
import com.carlot.car_lot.mapper.SaleMapper;
import com.carlot.car_lot.service.SaleService;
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
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;
    private final SaleMapper saleMapper;

    /** Reserves a car for a customer. Role rules are decided later; any logged-in user may call this. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleResponse reserve(@Valid @RequestBody SaleRequest request,
                                @AuthenticationPrincipal UserDetails principal) {
        return saleMapper.toResponse(saleService.reserve(request, principal.getUsername()));   // username = phone
    }

    /**
     * Changes the price, terms, due date and notes of a reserved sale (full replacement: send every field).
     * The car and the customer cannot be changed here. Role rules are decided later.
     */
    @PutMapping("/{id}")
    public SaleResponse update(@PathVariable Long id, @Valid @RequestBody UpdateSaleRequest request) {
        return saleMapper.toResponse(saleService.update(id, request));
    }

    /**
     * Completes a reserved sale: the car becomes SOLD. No body is needed.
     * Role rules are decided later. For now this does not check payments (that comes with the payments task).
     */
    @PatchMapping("/{id}/complete")
    public SaleResponse complete(@PathVariable Long id) {
        return saleMapper.toResponse(saleService.complete(id));
    }

    /**
     * Cancels a reserved sale: the car becomes AVAILABLE again. No body is needed.
     * Role rules are decided later. A completed sale cannot be cancelled here.
     */
    @PatchMapping("/{id}/cancel")
    public SaleResponse cancel(@PathVariable Long id) {
        return saleMapper.toResponse(saleService.cancel(id));
    }

    /**
     * Searches sales. All parameters are optional, for example:
     * /api/sales?status=RESERVED&customerId=1&reservedFrom=2026-11-01&reservedTo=2026-11-30&sortBy=salePrice
     * Dates are written as yyyy-MM-dd. Role rules are decided later.
     */
    @GetMapping
    public PageResponse<SaleResponse> search(
            SaleSearchCriteria criteria,   // the filters, read from the URL query
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "reservedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        return saleMapper.toPage(saleService.search(criteria, page, size, sortBy, direction));
    }

    /** Returns one sale by id. Role rules are decided later; any logged-in user may call this. */
    @GetMapping("/{id}")
    public SaleResponse getById(@PathVariable Long id) {
        return saleMapper.toResponse(saleService.getById(id));
    }
}
