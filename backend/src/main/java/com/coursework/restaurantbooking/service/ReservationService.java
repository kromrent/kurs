package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.admin.ReservationStatusUpdateRequest;
import com.coursework.restaurantbooking.dto.reservation.CreateReservationRequest;
import com.coursework.restaurantbooking.dto.reservation.ReservationResponse;
import com.coursework.restaurantbooking.dto.reservation.UpdateReservationRequest;
import com.coursework.restaurantbooking.entity.Client;
import com.coursework.restaurantbooking.entity.DiningTable;
import com.coursework.restaurantbooking.entity.Dish;
import com.coursework.restaurantbooking.entity.Reservation;
import com.coursework.restaurantbooking.entity.ReservationStatus;
import com.coursework.restaurantbooking.entity.Role;
import com.coursework.restaurantbooking.entity.UserAccount;
import com.coursework.restaurantbooking.exception.BusinessException;
import com.coursework.restaurantbooking.exception.NotFoundException;
import com.coursework.restaurantbooking.repository.DiningTableRepository;
import com.coursework.restaurantbooking.repository.DishRepository;
import com.coursework.restaurantbooking.repository.ReservationRepository;
import com.coursework.restaurantbooking.repository.UserAccountRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationService {

    private static final long RESERVATION_MANAGEMENT_HOURS_BEFORE_START = 5;

    private final ReservationRepository reservationRepository;
    private final DiningTableRepository diningTableRepository;
    private final DishRepository dishRepository;
    private final UserAccountRepository userAccountRepository;
    private final DtoMapperService dtoMapperService;

    public ReservationService(
            ReservationRepository reservationRepository,
            DiningTableRepository diningTableRepository,
            DishRepository dishRepository,
            UserAccountRepository userAccountRepository,
            DtoMapperService dtoMapperService
    ) {
        this.reservationRepository = reservationRepository;
        this.diningTableRepository = diningTableRepository;
        this.dishRepository = dishRepository;
        this.userAccountRepository = userAccountRepository;
        this.dtoMapperService = dtoMapperService;
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getMyReservations(String username) {
        Client client = getClientProfile(username);
        return reservationRepository.findByClientIdAndStatusNotOrderByReservationDateDescStartTimeDesc(
                        client.getId(),
                        ReservationStatus.CANCELLED
                )
                .stream()
                .map(dtoMapperService::toReservationResponse)
                .toList();
    }

    @Transactional
    public ReservationResponse createReservation(CreateReservationRequest request, String username) {
        Client client = getClientProfile(username);
        DiningTable table = diningTableRepository.findByIdForUpdate(request.tableId())
                .orElseThrow(() -> new NotFoundException("Table not found"));

        validateReservationRequest(request, table);

        Set<Long> requestedDishIds = request.dishIds() == null ? Set.of() : new LinkedHashSet<>(request.dishIds());
        List<Dish> dishes = dishRepository.findAllById(requestedDishIds);

        if (dishes.size() != requestedDishIds.size()) {
            throw new BusinessException("Some selected dishes do not exist");
        }

        boolean invalidDish = dishes.stream()
                .anyMatch(dish -> !dish.getRestaurant().getId().equals(table.getRestaurant().getId()));
        if (invalidDish) {
            throw new BusinessException("Only dishes from the selected restaurant can be pre-ordered");
        }

        Reservation reservation = new Reservation();
        reservation.setDiningTable(table);
        reservation.setClient(client);
        reservation.setReservationDate(request.reservationDate());
        reservation.setStartTime(request.startTime());
        reservation.setEndTime(request.endTime());
        reservation.setGuestCount(request.guestCount());
        reservation.setComment(request.comment());
        reservation.setStatus(ReservationStatus.CREATED);
        reservation.setDishes(new LinkedHashSet<>(dishes));

        reservationRepository.saveAndFlush(reservation);
        return dtoMapperService.toReservationResponse(reservation);
    }

    @Transactional
    public ReservationResponse cancelReservation(Long reservationId, String username) {
        Client client = getClientProfile(username);
        Reservation reservation = getReservation(reservationId);

        validateReservationOwnership(reservation, client);
        validateReservationCanBeManaged(reservation);

        reservation.setStatus(ReservationStatus.CANCELLED);
        return dtoMapperService.toReservationResponse(reservation);
    }

    @Transactional
    public ReservationResponse updateReservation(Long reservationId, UpdateReservationRequest request, String username) {
        Client client = getClientProfile(username);
        Reservation reservation = getReservation(reservationId);

        validateReservationOwnership(reservation, client);
        validateReservationCanBeManaged(reservation);
        validateReservationUpdateRequest(request, reservation);

        Set<Long> requestedDishIds = request.dishIds() == null ? Set.of() : new LinkedHashSet<>(request.dishIds());
        List<Dish> dishes = dishRepository.findAllById(requestedDishIds);

        if (dishes.size() != requestedDishIds.size()) {
            throw new BusinessException("Some selected dishes do not exist");
        }

        boolean invalidDish = dishes.stream()
                .anyMatch(dish -> !dish.getRestaurant().getId().equals(reservation.getDiningTable().getRestaurant().getId()));
        if (invalidDish) {
            throw new BusinessException("Only dishes from the selected restaurant can be selected");
        }

        reservation.setGuestCount(request.guestCount());
        reservation.setComment(request.comment());
        reservation.setDishes(new LinkedHashSet<>(dishes));

        reservationRepository.saveAndFlush(reservation);
        return dtoMapperService.toReservationResponse(reservation);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getAllReservations() {
        return reservationRepository.findAllByOrderByReservationDateDescStartTimeDesc()
                .stream()
                .map(dtoMapperService::toReservationResponse)
                .toList();
    }

    @Transactional
    public ReservationResponse updateReservationStatus(Long reservationId, ReservationStatusUpdateRequest request) {
        Reservation reservation = getReservation(reservationId);
        reservation.setStatus(request.status());
        return dtoMapperService.toReservationResponse(reservation);
    }

    private void validateReservationRequest(CreateReservationRequest request, DiningTable table) {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        if (!request.startTime().isBefore(request.endTime())) {
            throw new BusinessException("End time must be later than start time");
        }

        if (request.reservationDate().isEqual(today) && !request.startTime().isAfter(now)) {
            throw new BusinessException("Reservation start time must be in the future");
        }

        if (request.guestCount() < 1 || request.guestCount() > table.getSeats()) {
            throw new BusinessException("Guest count must be between 1 and table capacity");
        }

        boolean overlapExists = reservationRepository.existsOverlappingReservation(
                table.getId(),
                request.reservationDate(),
                List.of(ReservationStatus.CREATED, ReservationStatus.CONFIRMED),
                request.startTime(),
                request.endTime()
        );

        if (overlapExists) {
            throw new BusinessException("This table is already booked for the selected time");
        }
    }

    private Reservation getReservation(Long reservationId) {
        return reservationRepository.findById(reservationId)
                .orElseThrow(() -> new NotFoundException("Reservation not found"));
    }

    private void validateReservationOwnership(Reservation reservation, Client client) {
        if (!reservation.getClient().getId().equals(client.getId())) {
            throw new BusinessException("You can manage only your own reservations");
        }
    }

    private void validateReservationCanBeManaged(Reservation reservation) {
        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            throw new BusinessException("Reservation is already cancelled");
        }
        if (reservation.getStatus() == ReservationStatus.COMPLETED) {
            throw new BusinessException("Completed reservation cannot be changed");
        }

        LocalDateTime reservationStart = LocalDateTime.of(
                reservation.getReservationDate(),
                reservation.getStartTime()
        );
        LocalDateTime changeDeadline = reservationStart.minusHours(RESERVATION_MANAGEMENT_HOURS_BEFORE_START);

        if (LocalDateTime.now().isAfter(changeDeadline)) {
            throw new BusinessException("Reservation can be changed or cancelled no later than 5 hours before start");
        }
    }

    private void validateReservationUpdateRequest(UpdateReservationRequest request, Reservation reservation) {
        int tableSeats = reservation.getDiningTable().getSeats();
        if (request.guestCount() < 1 || request.guestCount() > tableSeats) {
            throw new BusinessException("Guest count must be between 1 and table capacity");
        }
    }

    private Client getClientProfile(String username) {
        UserAccount userAccount = userAccountRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("User not found"));

        if (userAccount.getRole() != Role.CLIENT || userAccount.getClient() == null) {
            throw new BusinessException("Only clients can create or manage personal reservations");
        }

        return userAccount.getClient();
    }
}
