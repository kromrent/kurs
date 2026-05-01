package com.coursework.restaurantbooking.dto.reservation;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Set;

public record CreateReservationRequest(
        @NotNull(message = "Table id is required")
        Long tableId,
        @NotNull(message = "Reservation date is required")
        @FutureOrPresent(message = "Reservation date cannot be in the past")
        LocalDate reservationDate,
        @NotNull(message = "Start time is required")
        LocalTime startTime,
        @NotNull(message = "End time is required")
        LocalTime endTime,
        @NotNull(message = "Guest count is required")
        Integer guestCount,
        @Size(max = 500, message = "Comment is too long")
        String comment,
        Set<Long> dishIds
) {
}
