package com.coursework.restaurantbooking.dto.restaurant;

import java.math.BigDecimal;
import java.util.List;

public record RestaurantDetailsResponse(
        Long id,
        String name,
        String address,
        String cuisine,
        String workingHours,
        BigDecimal rating,
        List<RestaurantImageResponse> images,
        List<TableResponse> tables,
        List<DishResponse> dishes
) {
}
