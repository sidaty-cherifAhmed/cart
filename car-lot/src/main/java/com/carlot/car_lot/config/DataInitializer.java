package com.carlot.car_lot.config;

import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.enums.Role;
import com.carlot.car_lot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /** Runs once at startup: creates the first owner only if the users table is empty. */
    @Bean
    public ApplicationRunner createFirstOwner(
            @Value("${app.owner.full-name}") String fullName,
            @Value("${app.owner.phone}") String phone,
            @Value("${app.owner.password}") String password) {
        return args -> {
            if (userRepository.count() > 0) {
                return;
            }

            User owner = new User();
            owner.setFullName(fullName);
            owner.setPhone(phone);
            owner.setPasswordHash(passwordEncoder.encode(password));
            owner.setRole(Role.OWNER);
            userRepository.save(owner);

            log.warn("First owner created with phone {}. Change the password after the first login.", phone);
        };
    }
}
