package com.carlot.car_lot.controller;

import com.carlot.car_lot.dto.LoginRequest;
import com.carlot.car_lot.dto.LoginResponse;
import com.carlot.car_lot.dto.UserResponse;
import com.carlot.car_lot.entity.User;
import com.carlot.car_lot.repository.UserRepository;
import com.carlot.car_lot.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        // Throws BadCredentialsException (wrong phone/password) or DisabledException (inactive user).
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.phone(), request.password()));

        User user = userRepository.findByPhone(request.phone()).orElseThrow();
        return new LoginResponse(jwtService.generateToken(user), user.getRole());
    }

    /** Returns the currently logged-in user; requires a valid token. */
    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal UserDetails principal) {
        User user = userRepository.findByPhone(principal.getUsername()).orElseThrow();
        return UserResponse.from(user);
    }
}
