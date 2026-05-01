package com.coursework.restaurantbooking.dto.restaurant;

public record TableResponse(
        Long id,
        Long restaurantId,
        String tableNumber,
        Integer seats,
        String location
) {
}
