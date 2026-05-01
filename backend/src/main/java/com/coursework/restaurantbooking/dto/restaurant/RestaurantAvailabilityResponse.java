package com.coursework.restaurantbooking.dto.restaurant;

import java.time.LocalDate;
import java.util.List;

public record RestaurantAvailabilityResponse(
        Long restaurantId,
        LocalDate reservationDate,
        List<TableOccupationResponse> occupiedSlots
) {
}
