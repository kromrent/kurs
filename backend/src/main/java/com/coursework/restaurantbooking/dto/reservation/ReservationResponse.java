package com.coursework.restaurantbooking.dto.reservation;

import com.coursework.restaurantbooking.dto.restaurant.DishResponse;
import com.coursework.restaurantbooking.entity.ReservationStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public record ReservationResponse(
        Long id,
        Long tableId,
        Long restaurantId,
        String restaurantName,
        String tableNumber,
        Long clientId,
        String clientName,
        LocalDate reservationDate,
        LocalTime startTime,
        LocalTime endTime,
        Integer guestCount,
        String comment,
        ReservationStatus status,
        List<DishResponse> dishes,
        LocalDateTime createdAt
) {
}
