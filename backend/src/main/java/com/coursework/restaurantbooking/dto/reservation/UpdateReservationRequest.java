package com.coursework.restaurantbooking.dto.reservation;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record UpdateReservationRequest(
        @NotNull(message = "Guest count is required")
        Integer guestCount,
        @Size(max = 500, message = "Comment is too long")
        String comment,
        Set<Long> dishIds
) {
}
