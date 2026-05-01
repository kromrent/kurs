package com.coursework.restaurantbooking.dto.restaurant;

import java.math.BigDecimal;
import java.util.List;

public record RestaurantSummaryResponse(
        Long id,
        String name,
        String address,
        String cuisine,
        String workingHours,
        BigDecimal rating,
        List<RestaurantImageResponse> images
) {
}
