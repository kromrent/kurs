package com.coursework.restaurantbooking.repository;

import com.coursework.restaurantbooking.entity.RestaurantImage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RestaurantImageRepository extends JpaRepository<RestaurantImage, Long> {

    List<RestaurantImage> findByRestaurantIdOrderByIdAsc(Long restaurantId);
}
