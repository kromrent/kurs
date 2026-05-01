package com.coursework.restaurantbooking.dto.admin;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record RestaurantUpsertRequest(
        @NotBlank(message = "Restaurant name is required")
        String name,
        @NotBlank(message = "Address is required")
        String address,
        @NotBlank(message = "Cuisine is required")
        String cuisine,
        @NotBlank(message = "Working hours are required")
        String workingHours,
        @NotNull(message = "Rating is required")
        @DecimalMin(value = "0.0", message = "Rating must be at least 0")
        @DecimalMax(value = "5.0", message = "Rating must be less than or equal to 5")
        BigDecimal rating
) {
}
