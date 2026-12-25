package com.carlot.car_lot.exception;

/** Thrown when the request conflicts with the current state of the data (for example, deleting a car that is in use). */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
