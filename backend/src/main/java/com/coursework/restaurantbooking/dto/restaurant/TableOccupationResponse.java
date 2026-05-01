package com.coursework.restaurantbooking.dto.restaurant;

import java.time.LocalTime;

public record TableOccupationResponse(
        Long tableId,
        LocalTime startTime,
        LocalTime endTime
) {
}
