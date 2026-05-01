package com.coursework.restaurantbooking.config;

import com.coursework.restaurantbooking.entity.Restaurant;
import com.coursework.restaurantbooking.entity.RestaurantImage;
import com.coursework.restaurantbooking.repository.RestaurantImageRepository;
import com.coursework.restaurantbooking.repository.RestaurantRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

@Configuration
public class RestaurantImageSeeder {

    private static final Map<String, List<String>> DEFAULT_GALLERIES = Map.of(
            "aurora grill", List.of(
                    "/restaurants/aurora-grill/aKyLx2GX.jfif",
                    "/restaurants/aurora-grill/HUTWT2EB.jpg",
                    "/restaurants/aurora-grill/JiczM8zZ.jfif",
                    "/restaurants/aurora-grill/N3ByCFCT.jpg",
                    "/restaurants/aurora-grill/R5lKFDb3.jfif",
                    "/restaurants/aurora-grill/sDE719SP.jfif",
                    "/restaurants/aurora-grill/z0Z9BUvZ.jfif"
            ),
            "volga terrace", List.of(
                    "/restaurants/volga-terrace/3FbYpAMv.jfif",
                    "/restaurants/volga-terrace/HflxbUNz.jfif",
                    "/restaurants/volga-terrace/J91jUlTR.jfif",
                    "/restaurants/volga-terrace/OalGXzV9.jfif"
            )
    );

    @Bean
    @Order(2)
    public CommandLineRunner seedRestaurantImages(
            RestaurantRepository restaurantRepository,
            RestaurantImageRepository restaurantImageRepository
    ) {
        return args -> {
            for (Restaurant restaurant : restaurantRepository.findAll()) {
                if (!restaurantImageRepository.findByRestaurantIdOrderByIdAsc(restaurant.getId()).isEmpty()) {
                    continue;
                }

                List<String> gallery = DEFAULT_GALLERIES.get(normalizeName(restaurant.getName()));
                if (gallery == null || gallery.isEmpty()) {
                    continue;
                }

                List<RestaurantImage> imagesToSave = new ArrayList<>();
                for (String imageUrl : gallery) {
                    RestaurantImage image = new RestaurantImage();
                    image.setRestaurant(restaurant);
                    image.setImageUrl(imageUrl);
                    image.setStoragePath("seeded" + imageUrl);
                    image.setOriginalFileName(extractFileName(imageUrl));
                    imagesToSave.add(image);
                }

                restaurantImageRepository.saveAll(imagesToSave);
            }
        };
    }

    private String normalizeName(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private String extractFileName(String value) {
        int slashIndex = value.lastIndexOf('/');
        return slashIndex >= 0 ? value.substring(slashIndex + 1) : value;
    }
}
