package com.coursework.restaurantbooking.repository;

import com.coursework.restaurantbooking.entity.Dish;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DishRepository extends JpaRepository<Dish, Long> {

    List<Dish> findByRestaurantIdOrderByNameAsc(Long restaurantId);
}
