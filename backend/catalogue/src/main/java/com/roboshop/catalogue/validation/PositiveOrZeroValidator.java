 package com.roboshop.catalogue.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/**
 * Validator implementation for {@link PositiveOrZero}.
 */
public class PositiveOrZeroValidator implements ConstraintValidator<PositiveOrZero, Number> {

    @Override
    public boolean isValid(Number value, ConstraintValidatorContext context) {
        return value == null || value.doubleValue() >= 0;
    }
}
