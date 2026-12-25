package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CustomerRepository extends JpaRepository<Customer, Long>, JpaSpecificationExecutor<Customer> {

    boolean existsByPhone(String phone);

    boolean existsByNationalId(String nationalId);
}
