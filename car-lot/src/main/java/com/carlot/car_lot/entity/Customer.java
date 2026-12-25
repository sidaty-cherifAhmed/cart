package com.carlot.car_lot.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 20)
    private String phone;

    /** NNI */
    @Column(name = "national_id", unique = true, length = 20)
    private String nationalId;

    @Column(name = "license_number", length = 30)
    private String licenseNumber;

    @Column(name = "id_photo_url", length = 500)
    private String idPhotoUrl;

    @Column(name = "license_photo_url", length = 500)
    private String licensePhotoUrl;

    @Column(nullable = false)
    private boolean blacklisted = false;

    @Column(name = "blacklist_reason")
    private String blacklistReason;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
