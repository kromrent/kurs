package com.coursework.restaurantbooking.dto.admin;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record DishUpsertRequest(
        @NotBlank(message = "Dish name is required")
        String name,
        @NotBlank(message = "Description is required")
        String description,
        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be positive")
        BigDecimal price,
        @NotNull(message = "Calories are required")
        @Min(value = 0, message = "Calories cannot be negative")
        Integer calories
) {
}
