package com.carlot.car_lot.repository;

import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    Optional<User> findByPhone(String phone);

    boolean existsByPhone(String phone);

    long countByRoleAndActiveTrue(Role role);
}
