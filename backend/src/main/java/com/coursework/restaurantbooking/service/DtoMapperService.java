package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.reservation.ReservationResponse;
import com.coursework.restaurantbooking.dto.restaurant.DishResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantAvailabilityResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantDetailsResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantImageResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantSummaryResponse;
import com.coursework.restaurantbooking.dto.restaurant.TableResponse;
import com.coursework.restaurantbooking.dto.restaurant.TableOccupationResponse;
import com.coursework.restaurantbooking.entity.DiningTable;
import com.coursework.restaurantbooking.entity.Dish;
import com.coursework.restaurantbooking.entity.Reservation;
import com.coursework.restaurantbooking.entity.Restaurant;
import com.coursework.restaurantbooking.entity.RestaurantImage;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DtoMapperService {

    public RestaurantSummaryResponse toRestaurantSummary(Restaurant restaurant) {
        return new RestaurantSummaryResponse(
                restaurant.getId(),
                restaurant.getName(),
                restaurant.getAddress(),
                restaurant.getCuisine(),
                restaurant.getWorkingHours(),
                restaurant.getRating(),
                restaurant.getImages().stream()
                        .map(this::toRestaurantImageResponse)
                        .toList()
        );
    }

    public RestaurantDetailsResponse toRestaurantDetails(Restaurant restaurant) {
        List<RestaurantImageResponse> images = restaurant.getImages()
                .stream()
                .map(this::toRestaurantImageResponse)
                .toList();

        List<TableResponse> tables = restaurant.getTables()
                .stream()
                .sorted(Comparator.comparing(DiningTable::getTableNumber))
                .map(this::toTableResponse)
                .toList();

        List<DishResponse> dishes = restaurant.getDishes()
                .stream()
                .sorted(Comparator.comparing(Dish::getName))
                .map(this::toDishResponse)
                .toList();

        return new RestaurantDetailsResponse(
                restaurant.getId(),
                restaurant.getName(),
                restaurant.getAddress(),
                restaurant.getCuisine(),
                restaurant.getWorkingHours(),
                restaurant.getRating(),
                images,
                tables,
                dishes
        );
    }

    public RestaurantAvailabilityResponse toRestaurantAvailability(
            Long restaurantId,
            java.time.LocalDate reservationDate,
            List<Reservation> reservations
    ) {
        List<TableOccupationResponse> occupiedSlots = reservations.stream()
                .map(this::toTableOccupationResponse)
                .toList();

        return new RestaurantAvailabilityResponse(
                restaurantId,
                reservationDate,
                occupiedSlots
        );
    }

    public TableResponse toTableResponse(DiningTable table) {
        return new TableResponse(
                table.getId(),
                table.getRestaurant().getId(),
                table.getTableNumber(),
                table.getSeats(),
                table.getLocation()
        );
    }

    public DishResponse toDishResponse(Dish dish) {
        return new DishResponse(
                dish.getId(),
                dish.getRestaurant().getId(),
                dish.getName(),
                dish.getDescription(),
                dish.getPrice(),
                dish.getCalories()
        );
    }

    public RestaurantImageResponse toRestaurantImageResponse(RestaurantImage image) {
        return new RestaurantImageResponse(
                image.getId(),
                image.getImageUrl(),
                image.getOriginalFileName()
        );
    }

    public TableOccupationResponse toTableOccupationResponse(Reservation reservation) {
        return new TableOccupationResponse(
                reservation.getDiningTable().getId(),
                reservation.getStartTime(),
                reservation.getEndTime()
        );
    }

    public ReservationResponse toReservationResponse(Reservation reservation) {
        List<DishResponse> dishes = reservation.getDishes()
                .stream()
                .sorted(Comparator.comparing(Dish::getName))
                .map(this::toDishResponse)
                .toList();

        return new ReservationResponse(
                reservation.getId(),
                reservation.getDiningTable().getId(),
                reservation.getDiningTable().getRestaurant().getId(),
                reservation.getDiningTable().getRestaurant().getName(),
                reservation.getDiningTable().getTableNumber(),
                reservation.getClient().getId(),
                reservation.getClient().getFullName(),
                reservation.getReservationDate(),
                reservation.getStartTime(),
                reservation.getEndTime(),
                reservation.getGuestCount(),
                reservation.getComment(),
                reservation.getStatus(),
                dishes,
                reservation.getCreatedAt()
        );
    }
}
