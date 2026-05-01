package com.coursework.restaurantbooking.dto.admin;

import com.coursework.restaurantbooking.entity.ReservationStatus;
import jakarta.validation.constraints.NotNull;

public record ReservationStatusUpdateRequest(
        @NotNull(message = "Status is required")
        ReservationStatus status
) {
}
