package com.carlot.car_lot.exception;

/** Thrown when the request is well-formed but breaks a business rule. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
