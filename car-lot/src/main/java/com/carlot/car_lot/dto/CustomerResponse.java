package com.carlot.car_lot.dto;

import com.carlot.car_lot.entity.Customer;

import java.time.LocalDateTime;

/**
 * Customer data returned by the API.
 * The ID and license photo file names are left out on purpose: those documents are sensitive.
 * Only "is there one?" is exposed; the photo itself is fetched through the protected documents endpoint.
 */
public record CustomerResponse(
        Long id,
        String fullName,
        String phone,
        String nationalId,
        String licenseNumber,
        boolean hasIdPhoto,
        boolean hasLicensePhoto,
        boolean blacklisted,
        String blacklistReason,
        String notes,
        LocalDateTime createdAt
) {

    public static CustomerResponse from(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getFullName(),
                customer.getPhone(),
                customer.getNationalId(),
                customer.getLicenseNumber(),
                customer.getIdPhotoUrl() != null,
                customer.getLicensePhotoUrl() != null,
                customer.isBlacklisted(),
                customer.getBlacklistReason(),
                customer.getNotes(),
                customer.getCreatedAt()
        );
    }
}
