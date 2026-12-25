package com.carlot.car_lot.dto;

import com.carlot.car_lot.enums.CarPurpose;
import com.carlot.car_lot.enums.CarStatus;

/** Search filters for cars. Every field is optional; a null field means "do not filter by this". */
public record CarSearchCriteria(
        String q,            // one search box: brand, model or plate number
        String brand,
        String model,
        CarStatus status,
        CarPurpose purpose,
        Short yearFrom,
        Short yearTo,
        Long priceFrom,      // asking (sale) price
        Long priceTo
) {
}
