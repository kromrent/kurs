package com.coursework.restaurantbooking.controller;

import com.coursework.restaurantbooking.dto.restaurant.RestaurantAvailabilityResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantDetailsResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantSummaryResponse;
import java.time.LocalDate;
import com.coursework.restaurantbooking.service.RestaurantService;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {

    private final RestaurantService restaurantService;

    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping
    public List<RestaurantSummaryResponse> getAllRestaurants() {
        return restaurantService.getAllRestaurants();
    }

    @GetMapping("/{id}")
    public RestaurantDetailsResponse getRestaurantDetails(@PathVariable Long id) {
        return restaurantService.getRestaurantDetails(id);
    }

    @GetMapping("/{id}/availability")
    public RestaurantAvailabilityResponse getRestaurantAvailability(
            @PathVariable Long id,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return restaurantService.getRestaurantAvailability(id, date);
    }
}
