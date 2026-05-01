package com.coursework.restaurantbooking.dto.auth;

public record LoginResponse(
        String token,
        String username,
        String role,
        Long clientId
) {
}
