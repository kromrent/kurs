package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.restaurant.RestaurantAvailabilityResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantDetailsResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantSummaryResponse;
import com.coursework.restaurantbooking.entity.Reservation;
import com.coursework.restaurantbooking.entity.ReservationStatus;
import com.coursework.restaurantbooking.entity.Restaurant;
import com.coursework.restaurantbooking.exception.NotFoundException;
import com.coursework.restaurantbooking.repository.ReservationRepository;
import com.coursework.restaurantbooking.repository.RestaurantRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final ReservationRepository reservationRepository;
    private final DtoMapperService dtoMapperService;

    public RestaurantService(
            RestaurantRepository restaurantRepository,
            ReservationRepository reservationRepository,
            DtoMapperService dtoMapperService
    ) {
        this.restaurantRepository = restaurantRepository;
        this.reservationRepository = reservationRepository;
        this.dtoMapperService = dtoMapperService;
    }

    @Transactional(readOnly = true)
    public List<RestaurantSummaryResponse> getAllRestaurants() {
        return restaurantRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
                .stream()
                .map(dtoMapperService::toRestaurantSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public RestaurantDetailsResponse getRestaurantDetails(Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Restaurant not found"));

        return dtoMapperService.toRestaurantDetails(restaurant);
    }

    @Transactional(readOnly = true)
    public RestaurantAvailabilityResponse getRestaurantAvailability(Long id, LocalDate reservationDate) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Restaurant not found"));

        List<Reservation> reservations = reservationRepository
                .findByDiningTableRestaurantIdAndReservationDateAndStatusInOrderByDiningTableTableNumberAscStartTimeAsc(
                        id,
                        reservationDate,
                        List.of(ReservationStatus.CREATED, ReservationStatus.CONFIRMED)
                );

        return dtoMapperService.toRestaurantAvailability(restaurant.getId(), reservationDate, reservations);
    }
}
