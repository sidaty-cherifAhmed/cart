package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.dto.PaymentResponse;
import com.carlot.car_lot.dto.PaymentSearchCriteria;
import com.carlot.car_lot.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The cashbook: all payments of the shop. Payments are recorded through the sale (and later the rental). */
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    /**
     * Searches all payments. All parameters are optional, for example:
     * /api/payments?method=CASH&paidFrom=2026-11-21&paidTo=2026-11-21&receivedById=2
     * Dates are written as yyyy-MM-dd. Role rules are decided later (this one should be owner only).
     */
    @GetMapping
    public PageResponse<PaymentResponse> search(
            PaymentSearchCriteria criteria,   // the filters, read from the URL query
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "paidAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        return PageResponse.of(paymentService.search(criteria, page, size, sortBy, direction), PaymentResponse::from);
    }
}
