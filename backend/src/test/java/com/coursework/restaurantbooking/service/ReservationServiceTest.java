package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.reservation.CreateReservationRequest;
import com.coursework.restaurantbooking.dto.reservation.ReservationResponse;
import com.coursework.restaurantbooking.entity.Client;
import com.coursework.restaurantbooking.entity.DiningTable;
import com.coursework.restaurantbooking.entity.Reservation;
import com.coursework.restaurantbooking.entity.ReservationStatus;
import com.coursework.restaurantbooking.entity.Restaurant;
import com.coursework.restaurantbooking.entity.Role;
import com.coursework.restaurantbooking.entity.UserAccount;
import com.coursework.restaurantbooking.exception.BusinessException;
import com.coursework.restaurantbooking.repository.DiningTableRepository;
import com.coursework.restaurantbooking.repository.DishRepository;
import com.coursework.restaurantbooking.repository.ReservationRepository;
import com.coursework.restaurantbooking.repository.UserAccountRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private DiningTableRepository diningTableRepository;

    @Mock
    private DishRepository dishRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private DtoMapperService dtoMapperService;

    @InjectMocks
    private ReservationService reservationService;

    @Test
    void createReservationRejectsOverlappingTableTime() {
        Client client = client(10L);
        DiningTable table = table(1L, 4);
        CreateReservationRequest request = new CreateReservationRequest(
                1L,
                LocalDate.now().plusDays(1),
                LocalTime.of(18, 0),
                LocalTime.of(20, 0),
                2,
                "",
                Set.of()
        );

        when(userAccountRepository.findByUsername("anna@example.com")).thenReturn(Optional.of(clientUser(client)));
        when(diningTableRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(table));
        when(reservationRepository.existsOverlappingReservation(
                eq(1L),
                eq(request.reservationDate()),
                anyCollection(),
                eq(request.startTime()),
                eq(request.endTime())
        )).thenReturn(true);

        assertThatThrownBy(() -> reservationService.createReservation(request, "anna@example.com"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("This table is already booked for the selected time");

        verify(reservationRepository, never()).saveAndFlush(any(Reservation.class));
    }

    @Test
    void cancelReservationRejectsChangesLessThanFiveHoursBeforeStart() {
        Client client = client(10L);
        Reservation reservation = reservation(client, LocalDateTime.now().plusHours(4));
        reservation.setId(100L);

        when(userAccountRepository.findByUsername("anna@example.com")).thenReturn(Optional.of(clientUser(client)));
        when(reservationRepository.findById(100L)).thenReturn(Optional.of(reservation));

        assertThatThrownBy(() -> reservationService.cancelReservation(100L, "anna@example.com"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Reservation can be changed or cancelled no later than 5 hours before start");
    }

    @Test
    void cancelReservationSetsCancelledWhenDeadlineAllowsIt() {
        Client client = client(10L);
        Reservation reservation = reservation(client, LocalDateTime.now().plusHours(6));
        reservation.setId(100L);
        ReservationResponse response = new ReservationResponse(
                100L,
                1L,
                1L,
                "Aurora Grill",
                "A1",
                10L,
                "Anna Petrova",
                reservation.getReservationDate(),
                reservation.getStartTime(),
                reservation.getEndTime(),
                2,
                "",
                ReservationStatus.CANCELLED,
                List.of(),
                LocalDateTime.now()
        );

        when(userAccountRepository.findByUsername("anna@example.com")).thenReturn(Optional.of(clientUser(client)));
        when(reservationRepository.findById(100L)).thenReturn(Optional.of(reservation));
        when(dtoMapperService.toReservationResponse(reservation)).thenReturn(response);

        ReservationResponse actual = reservationService.cancelReservation(100L, "anna@example.com");

        assertThat(reservation.getStatus()).isEqualTo(ReservationStatus.CANCELLED);
        assertThat(actual.status()).isEqualTo(ReservationStatus.CANCELLED);
    }

    @Test
    void createReservationRejectsGuestCountAboveTableCapacity() {
        Client client = client(10L);
        DiningTable table = table(1L, 2);
        CreateReservationRequest request = new CreateReservationRequest(
                1L,
                LocalDate.now().plusDays(1),
                LocalTime.of(18, 0),
                LocalTime.of(20, 0),
                3,
                "",
                Set.of()
        );

        when(userAccountRepository.findByUsername("anna@example.com")).thenReturn(Optional.of(clientUser(client)));
        when(diningTableRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(table));

        assertThatThrownBy(() -> reservationService.createReservation(request, "anna@example.com"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Guest count must be between 1 and table capacity");
    }

    private UserAccount clientUser(Client client) {
        UserAccount userAccount = new UserAccount();
        userAccount.setUsername("anna@example.com");
        userAccount.setRole(Role.CLIENT);
        userAccount.setClient(client);
        return userAccount;
    }

    private Client client(Long id) {
        Client client = new Client();
        client.setId(id);
        client.setFullName("Anna Petrova");
        client.setEmail("anna@example.com");
        client.setPhone("+79990000000");
        return client;
    }

    private DiningTable table(Long id, int seats) {
        Restaurant restaurant = new Restaurant();
        restaurant.setId(1L);
        restaurant.setName("Aurora Grill");
        restaurant.setAddress("12 Turgeneva St.");
        restaurant.setCuisine("European");
        restaurant.setWorkingHours("10:00 - 23:00");
        restaurant.setRating(new BigDecimal("4.7"));

        DiningTable table = new DiningTable();
        table.setId(id);
        table.setRestaurant(restaurant);
        table.setTableNumber("A1");
        table.setSeats(seats);
        table.setLocation("Window");
        return table;
    }

    private Reservation reservation(Client client, LocalDateTime startDateTime) {
        Reservation reservation = new Reservation();
        reservation.setDiningTable(table(1L, 4));
        reservation.setClient(client);
        reservation.setReservationDate(startDateTime.toLocalDate());
        reservation.setStartTime(startDateTime.toLocalTime());
        reservation.setEndTime(startDateTime.plusHours(2).toLocalTime());
        reservation.setGuestCount(2);
        reservation.setComment("");
        reservation.setStatus(ReservationStatus.CREATED);
        reservation.setCreatedAt(LocalDateTime.now());
        reservation.setUpdatedAt(LocalDateTime.now());
        return reservation;
    }
}
