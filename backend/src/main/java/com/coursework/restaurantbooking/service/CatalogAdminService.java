package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.admin.DishUpsertRequest;
import com.coursework.restaurantbooking.dto.admin.RestaurantUpsertRequest;
import com.coursework.restaurantbooking.dto.admin.TableUpsertRequest;
import com.coursework.restaurantbooking.dto.restaurant.DishResponse;
import com.coursework.restaurantbooking.dto.restaurant.RestaurantDetailsResponse;
import com.coursework.restaurantbooking.dto.restaurant.TableResponse;
import com.coursework.restaurantbooking.entity.DiningTable;
import com.coursework.restaurantbooking.entity.Dish;
import com.coursework.restaurantbooking.entity.Restaurant;
import com.coursework.restaurantbooking.entity.RestaurantImage;
import com.coursework.restaurantbooking.exception.BusinessException;
import com.coursework.restaurantbooking.exception.NotFoundException;
import com.coursework.restaurantbooking.repository.DiningTableRepository;
import com.coursework.restaurantbooking.repository.DishRepository;
import com.coursework.restaurantbooking.repository.ReservationRepository;
import com.coursework.restaurantbooking.repository.RestaurantImageRepository;
import com.coursework.restaurantbooking.repository.RestaurantRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CatalogAdminService {

    private final RestaurantRepository restaurantRepository;
    private final DiningTableRepository diningTableRepository;
    private final DishRepository dishRepository;
    private final ReservationRepository reservationRepository;
    private final RestaurantImageRepository restaurantImageRepository;
    private final RestaurantImageStorageService restaurantImageStorageService;
    private final DtoMapperService dtoMapperService;

    public CatalogAdminService(
            RestaurantRepository restaurantRepository,
            DiningTableRepository diningTableRepository,
            DishRepository dishRepository,
            ReservationRepository reservationRepository,
            RestaurantImageRepository restaurantImageRepository,
            RestaurantImageStorageService restaurantImageStorageService,
            DtoMapperService dtoMapperService
    ) {
        this.restaurantRepository = restaurantRepository;
        this.diningTableRepository = diningTableRepository;
        this.dishRepository = dishRepository;
        this.reservationRepository = reservationRepository;
        this.restaurantImageRepository = restaurantImageRepository;
        this.restaurantImageStorageService = restaurantImageStorageService;
        this.dtoMapperService = dtoMapperService;
    }

    @Transactional
    public RestaurantDetailsResponse createRestaurant(RestaurantUpsertRequest request) {
        Restaurant restaurant = new Restaurant();
        applyRestaurantRequest(restaurant, request);
        restaurantRepository.save(restaurant);
        return dtoMapperService.toRestaurantDetails(restaurant);
    }

    @Transactional
    public RestaurantDetailsResponse updateRestaurant(Long restaurantId, RestaurantUpsertRequest request) {
        Restaurant restaurant = getRestaurant(restaurantId);
        applyRestaurantRequest(restaurant, request);
        return dtoMapperService.toRestaurantDetails(restaurant);
    }

    @Transactional
    public void deleteRestaurant(Long restaurantId) {
        if (reservationRepository.existsByDiningTableRestaurantId(restaurantId)) {
            throw new BusinessException("Restaurant cannot be deleted because it has reservations");
        }

        restaurantImageRepository.findByRestaurantIdOrderByIdAsc(restaurantId)
                .forEach(image -> restaurantImageStorageService.deleteStoredFile(image.getStoragePath()));
        restaurantRepository.delete(getRestaurant(restaurantId));
    }

    @Transactional
    public RestaurantDetailsResponse uploadRestaurantImages(Long restaurantId, List<MultipartFile> files) {
        Restaurant restaurant = getRestaurant(restaurantId);
        if (files == null || files.isEmpty()) {
            throw new BusinessException("At least one image file is required");
        }

        int uploadedCount = 0;
        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                continue;
            }

            addRestaurantImage(restaurant, file);
            uploadedCount++;
        }

        if (uploadedCount == 0) {
            throw new BusinessException("At least one image file is required");
        }

        restaurantImageRepository.flush();
        return dtoMapperService.toRestaurantDetails(restaurant);
    }

    @Transactional
    public RestaurantDetailsResponse deleteRestaurantImage(Long imageId) {
        RestaurantImage image = restaurantImageRepository.findById(imageId)
                .orElseThrow(() -> new NotFoundException("Restaurant image not found"));

        Restaurant restaurant = getRestaurant(image.getRestaurant().getId());
        restaurant.getImages().removeIf(existingImage -> imageId.equals(existingImage.getId()));
        restaurantImageRepository.delete(image);
        restaurantImageRepository.flush();
        restaurantImageStorageService.deleteStoredFile(image.getStoragePath());

        return dtoMapperService.toRestaurantDetails(restaurant);
    }

    @Transactional
    public TableResponse createTable(Long restaurantId, TableUpsertRequest request) {
        Restaurant restaurant = getRestaurant(restaurantId);
        DiningTable table = new DiningTable();
        table.setRestaurant(restaurant);
        applyTableRequest(table, request);
        diningTableRepository.save(table);
        return dtoMapperService.toTableResponse(table);
    }

    @Transactional
    public TableResponse updateTable(Long tableId, TableUpsertRequest request) {
        DiningTable table = getTable(tableId);
        applyTableRequest(table, request);
        return dtoMapperService.toTableResponse(table);
    }

    @Transactional
    public void deleteTable(Long tableId) {
        if (reservationRepository.existsByDiningTableId(tableId)) {
            throw new BusinessException("Table cannot be deleted because it has reservations");
        }

        diningTableRepository.delete(getTable(tableId));
    }

    @Transactional
    public DishResponse createDish(Long restaurantId, DishUpsertRequest request) {
        Restaurant restaurant = getRestaurant(restaurantId);
        Dish dish = new Dish();
        dish.setRestaurant(restaurant);
        applyDishRequest(dish, request);
        dishRepository.save(dish);
        return dtoMapperService.toDishResponse(dish);
    }

    @Transactional
    public DishResponse updateDish(Long dishId, DishUpsertRequest request) {
        Dish dish = getDish(dishId);
        applyDishRequest(dish, request);
        return dtoMapperService.toDishResponse(dish);
    }

    @Transactional
    public void deleteDish(Long dishId) {
        if (reservationRepository.existsByDishesId(dishId)) {
            throw new BusinessException("Dish cannot be deleted because it is used in reservations");
        }

        dishRepository.delete(getDish(dishId));
    }

    private Restaurant getRestaurant(Long restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new NotFoundException("Restaurant not found"));
    }

    private DiningTable getTable(Long tableId) {
        return diningTableRepository.findById(tableId)
                .orElseThrow(() -> new NotFoundException("Table not found"));
    }

    private Dish getDish(Long dishId) {
        return dishRepository.findById(dishId)
                .orElseThrow(() -> new NotFoundException("Dish not found"));
    }

    private void applyRestaurantRequest(Restaurant restaurant, RestaurantUpsertRequest request) {
        restaurant.setName(request.name());
        restaurant.setAddress(request.address());
        restaurant.setCuisine(request.cuisine());
        restaurant.setWorkingHours(request.workingHours());
        restaurant.setRating(request.rating());
    }

    private void applyTableRequest(DiningTable table, TableUpsertRequest request) {
        table.setTableNumber(request.tableNumber());
        table.setSeats(request.seats());
        table.setLocation(request.location());
    }

    private void applyDishRequest(Dish dish, DishUpsertRequest request) {
        dish.setName(request.name());
        dish.setDescription(request.description());
        dish.setPrice(request.price());
        dish.setCalories(request.calories());
    }

    private void addRestaurantImage(Restaurant restaurant, MultipartFile file) {
        RestaurantImageStorageService.StoredRestaurantImage storedImage = restaurantImageStorageService
                .storeRestaurantImage(restaurant.getId(), file);

        RestaurantImage image = new RestaurantImage();
        image.setRestaurant(restaurant);
        image.setImageUrl(storedImage.publicUrl());
        image.setStoragePath(storedImage.storagePath());
        image.setOriginalFileName(storedImage.originalFileName());
        restaurant.getImages().add(restaurantImageRepository.save(image));
    }
}
