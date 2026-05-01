package com.coursework.restaurantbooking.controller;

import com.coursework.restaurantbooking.dto.reservation.CreateReservationRequest;
import com.coursework.restaurantbooking.dto.reservation.ReservationResponse;
import com.coursework.restaurantbooking.dto.reservation.UpdateReservationRequest;
import com.coursework.restaurantbooking.service.ReservationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reservations")
@PreAuthorize("isAuthenticated()")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @GetMapping("/my")
    public List<ReservationResponse> getMyReservations(Authentication authentication) {
        return reservationService.getMyReservations(authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponse createReservation(
            @Valid @RequestBody CreateReservationRequest request,
            Authentication authentication
    ) {
        return reservationService.createReservation(request, authentication.getName());
    }

    @PatchMapping("/{reservationId}/cancel")
    public ReservationResponse cancelReservation(@PathVariable Long reservationId, Authentication authentication) {
        return reservationService.cancelReservation(reservationId, authentication.getName());
    }

    @PatchMapping("/{reservationId}")
    public ReservationResponse updateReservation(
            @PathVariable Long reservationId,
            @Valid @RequestBody UpdateReservationRequest request,
            Authentication authentication
    ) {
        return reservationService.updateReservation(reservationId, request, authentication.getName());
    }
}
