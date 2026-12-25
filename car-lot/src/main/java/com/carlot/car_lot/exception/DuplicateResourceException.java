package com.carlot.car_lot.exception;

/** Thrown when creating something that already exists (for example, a phone number already in use). */
public class DuplicateResourceException extends RuntimeException {

    public DuplicateResourceException(String message) {
        super(message);
    }
}
