package com.coursework.restaurantbooking.dto.auth;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.util.Set;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class RegisterRequestValidationTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        validatorFactory.close();
    }

    @Test
    void validRequestPassesValidation() {
        RegisterRequest request = new RegisterRequest(
                "Anna Petrova",
                "+7 (999) 000-00-00",
                "anna@example.com",
                "client123"
        );

        Set<ConstraintViolation<RegisterRequest>> violations = validator.validate(request);

        assertThat(violations).isEmpty();
    }

    @Test
    void invalidEmailFailsValidation() {
        RegisterRequest request = new RegisterRequest(
                "Anna Petrova",
                "+79990000000",
                "not-email",
                "client123"
        );

        Set<ConstraintViolation<RegisterRequest>> violations = validator.validate(request);

        assertThat(violations)
                .extracting(ConstraintViolation::getMessage)
                .contains("Email must be valid");
    }

    @Test
    void invalidPhoneFailsValidation() {
        RegisterRequest request = new RegisterRequest(
                "Anna Petrova",
                "phone",
                "anna@example.com",
                "client123"
        );

        Set<ConstraintViolation<RegisterRequest>> violations = validator.validate(request);

        assertThat(violations)
                .extracting(ConstraintViolation::getMessage)
                .contains("Phone must be valid");
    }

    @Test
    void shortPasswordFailsValidation() {
        RegisterRequest request = new RegisterRequest(
                "Anna Petrova",
                "+79990000000",
                "anna@example.com",
                "123"
        );

        Set<ConstraintViolation<RegisterRequest>> violations = validator.validate(request);

        assertThat(violations)
                .extracting(ConstraintViolation::getMessage)
                .contains("Password must contain at least 6 characters");
    }
}
