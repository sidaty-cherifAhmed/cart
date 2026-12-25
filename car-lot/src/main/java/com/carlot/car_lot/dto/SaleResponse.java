package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.Sale;
import com.carlot.car_lot.enums.PaymentTerms;
import com.carlot.car_lot.enums.SaleStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Sale data returned by the API, with a short description of the car, the customer and the seller. */
public record SaleResponse(
        Long id,
        SaleStatus status,
        PaymentTerms paymentTerms,
        Long salePrice,
        long paidAmount,               // all payments minus refunds
        long remainingAmount,          // salePrice minus paidAmount
        LocalDateTime reservedAt,
        LocalDateTime soldAt,          // null until the sale is completed
        LocalDate balanceDueDate,      // only for installment sales
        String notes,
        LocalDateTime createdAt,
        Long carId,
        String carName,                // for example "Toyota Hilux"
        String carPlateNumber,
        Long customerId,
        String customerName,
        String customerPhone,
        Long sellerId,
        String sellerName
) {

    /** The paid amount comes from the payments table, so the caller (SaleMapper) gives it. */
    public static SaleResponse from(Sale sale, long paidAmount) {
        return new SaleResponse(
                sale.getId(),
                sale.getStatus(),
                sale.getPaymentTerms(),
                sale.getSalePrice(),
                paidAmount,
                sale.getSalePrice() - paidAmount,
                sale.getReservedAt(),
                sale.getSoldAt(),
                sale.getBalanceDueDate(),
                sale.getNotes(),
                sale.getCreatedAt(),
                sale.getCar().getId(),
                sale.getCar().getBrand() + " " + sale.getCar().getModel(),
                sale.getCar().getPlateNumber(),
                sale.getCustomer().getId(),
                sale.getCustomer().getFullName(),
                sale.getCustomer().getPhone(),
                sale.getSeller().getId(),
                sale.getSeller().getFullName()
        );
    }
}
