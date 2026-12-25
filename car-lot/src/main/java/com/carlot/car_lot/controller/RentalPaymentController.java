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

/** The payments of one rental. The customer pays after the return, so only RENTAL_FEE is accepted. */
@RestController
@RequestMapping("/api/rentals/{rentalId}/payments")
@RequiredArgsConstructor
public class RentalPaymentController {

    private final PaymentService paymentService;

    /** Lists the payments of a rental, the oldest first. Role rules are decided later. */
    @GetMapping
    public List<PaymentResponse> list(@PathVariable Long rentalId) {
        return paymentService.listForRental(rentalId).stream().map(PaymentResponse::from).toList();
    }

    /**
     * Records a payment for a rental, after the car was returned. The type must be RENTAL_FEE.
     * Role rules are decided later. A payment cannot be edited or deleted afterwards.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse add(@PathVariable Long rentalId,
                               @Valid @RequestBody PaymentRequest request,
                               @AuthenticationPrincipal UserDetails principal) {
        return PaymentResponse.from(paymentService.addToRental(rentalId, request, principal.getUsername()));   // username = phone
    }
}
