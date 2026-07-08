package com.roboshop.catalogue.exception;

/**
 * Thrown when a requested product does not exist in the catalogue.
 */
public class ProductNotFoundException extends RuntimeException {

    public ProductNotFoundException(String message) {
        super(message);
    }
}
