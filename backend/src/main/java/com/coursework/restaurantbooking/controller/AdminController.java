package com.coursework.restaurantbooking.controller;

import com.coursework.restaurantbooking.dto.admin.DishUpsertRequest;
import com.coursework.restaurantbooking.dto.admin.ReservationStatusUpdateRequest;
import com.coursework.restaurantbooking.dto.admin.RestaurantUpsertRequest;
import com.coursework.restaurantbooking.dto.admin.TableUpsertRequest;
import com.coursework.restaurantbooking.dto.reservation.ReservationResponse;
import com.coursework.restaurantbooking.dto.restaurant.DishResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantDetailsResponse;
import com.coursework.restaurantbooking.dto.restaurant.TableResponse;
import com.coursework.restaurantbooking.service.CatalogAdminService;
import com.coursework.restaurantbooking.service.ReservationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class AdminController {

    private final CatalogAdminService catalogAdminService;
    private final ReservationService reservationService;

    public AdminController(CatalogAdminService catalogAdminService, ReservationService reservationService) {
        this.catalogAdminService = catalogAdminService;
        this.reservationService = reservationService;
    }

    @PostMapping("/restaurants")
    @ResponseStatus(HttpStatus.CREATED)
    public RestaurantDetailsResponse createRestaurant(@Valid @RequestBody RestaurantUpsertRequest request) {
        return catalogAdminService.createRestaurant(request);
    }

    @PutMapping("/restaurants/{restaurantId}")
    public RestaurantDetailsResponse updateRestaurant(
            @PathVariable Long restaurantId,
            @Valid @RequestBody RestaurantUpsertRequest request
    ) {
        return catalogAdminService.updateRestaurant(restaurantId, request);
    }

    @DeleteMapping("/restaurants/{restaurantId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRestaurant(@PathVariable Long restaurantId) {
        catalogAdminService.deleteRestaurant(restaurantId);
    }

    @PostMapping("/restaurants/{restaurantId}/images")
    public RestaurantDetailsResponse uploadRestaurantImages(
            @PathVariable Long restaurantId,
            @RequestParam("files") List<MultipartFile> files
    ) {
        return catalogAdminService.uploadRestaurantImages(restaurantId, files);
    }

    @DeleteMapping("/restaurant-images/{imageId}")
    public RestaurantDetailsResponse deleteRestaurantImage(@PathVariable Long imageId) {
        return catalogAdminService.deleteRestaurantImage(imageId);
    }

    @PostMapping("/restaurants/{restaurantId}/tables")
    @ResponseStatus(HttpStatus.CREATED)
    public TableResponse createTable(
            @PathVariable Long restaurantId,
            @Valid @RequestBody TableUpsertRequest request
    ) {
        return catalogAdminService.createTable(restaurantId, request);
    }

    @PutMapping("/tables/{tableId}")
    public TableResponse updateTable(@PathVariable Long tableId, @Valid @RequestBody TableUpsertRequest request) {
        return catalogAdminService.updateTable(tableId, request);
    }

    @DeleteMapping("/tables/{tableId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTable(@PathVariable Long tableId) {
        catalogAdminService.deleteTable(tableId);
    }

    @PostMapping("/restaurants/{restaurantId}/dishes")
    @ResponseStatus(HttpStatus.CREATED)
    public DishResponse createDish(
            @PathVariable Long restaurantId,
            @Valid @RequestBody DishUpsertRequest request
    ) {
        return catalogAdminService.createDish(restaurantId, request);
    }

    @PutMapping("/dishes/{dishId}")
    public DishResponse updateDish(@PathVariable Long dishId, @Valid @RequestBody DishUpsertRequest request) {
        return catalogAdminService.updateDish(dishId, request);
    }

    @DeleteMapping("/dishes/{dishId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDish(@PathVariable Long dishId) {
        catalogAdminService.deleteDish(dishId);
    }

    @GetMapping("/reservations")
    public List<ReservationResponse> getAllReservations() {
        return reservationService.getAllReservations();
    }

    @PatchMapping("/reservations/{reservationId}/status")
    public ReservationResponse updateReservationStatus(
            @PathVariable Long reservationId,
            @Valid @RequestBody ReservationStatusUpdateRequest request
    ) {
        return reservationService.updateReservationStatus(reservationId, request);
    }
}
