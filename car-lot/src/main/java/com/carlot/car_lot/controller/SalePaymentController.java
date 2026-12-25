package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.PaymentRequest;
import com.carlot.car_lot.dto.PaymentResponse;
import com.carlot.car_lot.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** The payments of one sale. Rental payments will get their own controller when rentals are built. */
@RestController
@RequestMapping("/api/sales/{saleId}/payments")
@RequiredArgsConstructor
public class SalePaymentController {

    private final PaymentService paymentService;

    /** Lists the payments of a sale, the oldest first. Role rules are decided later. */
    @GetMapping
    public List<PaymentResponse> list(@PathVariable Long saleId) {
        return paymentService.listForSale(saleId).stream().map(PaymentResponse::from).toList();
    }

    /**
     * Records a payment or a refund for a sale. Role rules are decided later; any logged-in user may call this.
     * A payment cannot be edited or deleted afterwards: fix a mistake with a REFUND.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse add(@PathVariable Long saleId,
                               @Valid @RequestBody PaymentRequest request,
                               @AuthenticationPrincipal UserDetails principal) {
        return PaymentResponse.from(paymentService.addToSale(saleId, request, principal.getUsername()));   // username = phone
    }
}
