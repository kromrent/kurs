package com.coursework.restaurantbooking.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        String fullName,
        @NotBlank(message = "Phone is required")
        @Pattern(
                regexp = "^\\+?[0-9][0-9\\s().-]{8,18}[0-9]$",
                message = "Phone must be valid"
        )
        String phone,
        @Email(message = "Email must be valid")
        @NotBlank(message = "Email is required")
        String email,
        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must contain at least 6 characters")
        String password
) {
}
