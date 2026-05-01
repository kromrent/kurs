package com.coursework.restaurantbooking.dto.restaurant;

public record RestaurantImageResponse(
        Long id,
        String url,
        String originalFileName
) {
}
