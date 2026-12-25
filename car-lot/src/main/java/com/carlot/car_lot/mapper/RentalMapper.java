package com.carlot.car_lot.mapper;

import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.dto.RentalResponse;
import com.carlot.car_lot.entity.Rental;
import com.carlot.car_lot.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Turns rentals into API answers, adding the paid and remaining amounts that come from the payments table. */
@Component
@RequiredArgsConstructor
public class RentalMapper {

    private final PaymentRepository paymentRepository;

    /** One rental: one extra query for its paid amount. */
    public RentalResponse toResponse(Rental rental) {
        return RentalResponse.from(rental, paymentRepository.netPaidForRental(rental.getId()));
    }

    /** A page of rentals: ONE extra query for the paid amounts of the whole page, not one per rental. */
    public PageResponse<RentalResponse> toPage(Page<Rental> page) {
        List<Long> ids = page.getContent().stream().map(Rental::getId).toList();

        Map<Long, Long> paidByRental = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Object[] row : paymentRepository.netPaidForRentals(ids)) {
                paidByRental.put((Long) row[0], ((Number) row[1]).longValue());
            }
        }

        return PageResponse.of(page, rental -> RentalResponse.from(rental, paidByRental.getOrDefault(rental.getId(), 0L)));
    }
}
