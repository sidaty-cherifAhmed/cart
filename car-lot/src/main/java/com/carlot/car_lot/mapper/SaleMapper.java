package com.carlot.car_lot.mapper;

import com.carlot.car_lot.dto.PageResponse;
import com.carlot.car_lot.dto.SaleResponse;
import com.carlot.car_lot.entity.Sale;
import com.carlot.car_lot.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Turns sales into API answers, adding the paid and remaining amounts that come from the payments table. */
@Component
@RequiredArgsConstructor
public class SaleMapper {

    private final PaymentRepository paymentRepository;

    /** One sale: one extra query for its paid amount. */
    public SaleResponse toResponse(Sale sale) {
        return SaleResponse.from(sale, paymentRepository.netPaidForSale(sale.getId()));
    }

    /** A page of sales: ONE extra query for the paid amounts of the whole page, not one per sale. */
    public PageResponse<SaleResponse> toPage(Page<Sale> page) {
        List<Long> ids = page.getContent().stream().map(Sale::getId).toList();

        Map<Long, Long> paidBySale = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Object[] row : paymentRepository.netPaidForSales(ids)) {
                paidBySale.put((Long) row[0], ((Number) row[1]).longValue());
            }
        }

        return PageResponse.of(page, sale -> SaleResponse.from(sale, paidBySale.getOrDefault(sale.getId(), 0L)));
    }
}
