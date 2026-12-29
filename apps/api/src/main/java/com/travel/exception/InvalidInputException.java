package com.travel.exception;

/** A request the client can fix. The message is returned to the client as is. */
public class InvalidInputException extends RuntimeException {
    public InvalidInputException(String message) {
        super(message);
    }
}
