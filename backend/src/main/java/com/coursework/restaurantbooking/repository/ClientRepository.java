package com.coursework.restaurantbooking.repository;

import com.coursework.restaurantbooking.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {

    boolean existsByEmail(String email);
}
