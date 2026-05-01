package com.coursework.restaurantbooking.repository;

import com.coursework.restaurantbooking.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
}
