package com.coursework.restaurantbooking.dto.admin;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TableUpsertRequest(
        @NotBlank(message = "Table number is required")
        String tableNumber,
        @NotNull(message = "Seats are required")
        @Min(value = 1, message = "Seats must be at least 1")
        Integer seats,
        @NotBlank(message = "Location is required")
        String location
) {
}
