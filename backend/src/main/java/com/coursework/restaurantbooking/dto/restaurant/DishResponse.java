package com.coursework.restaurantbooking.dto.restaurant;

import java.math.BigDecimal;

public record DishResponse(
        Long id,
        Long restaurantId,
        String name,
        String description,
        BigDecimal price,
        Integer calories
) {
}
