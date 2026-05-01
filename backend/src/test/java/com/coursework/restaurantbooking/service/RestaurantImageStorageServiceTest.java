package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.exception.BusinessException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RestaurantImageStorageServiceTest {

    @TempDir
    private Path tempDir;

    @Test
    void storesImageInRestaurantDirectoryAndReturnsPublicUrl() {
        RestaurantImageStorageService storageService = new RestaurantImageStorageService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "files",
                "photo.jpg",
                "image/jpeg",
                new byte[] {1, 2, 3}
        );

        RestaurantImageStorageService.StoredRestaurantImage storedImage = storageService.storeRestaurantImage(5L, file);

        Path storedPath = tempDir.resolve(storedImage.storagePath());
        assertThat(storedImage.publicUrl()).startsWith("/media/restaurants/5/");
        assertThat(storedImage.storagePath()).startsWith("restaurants/5/");
        assertThat(storedImage.originalFileName()).isEqualTo("photo.jpg");
        assertThat(Files.exists(storedPath)).isTrue();
    }

    @Test
    void rejectsNonImageFiles() {
        RestaurantImageStorageService storageService = new RestaurantImageStorageService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "files",
                "notes.txt",
                "text/plain",
                new byte[] {1, 2, 3}
        );

        assertThatThrownBy(() -> storageService.storeRestaurantImage(5L, file))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Only image files are supported");
    }

    @Test
    void deletesStoredFile() {
        RestaurantImageStorageService storageService = new RestaurantImageStorageService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "files",
                "photo.jpg",
                "image/jpeg",
                new byte[] {1, 2, 3}
        );
        RestaurantImageStorageService.StoredRestaurantImage storedImage = storageService.storeRestaurantImage(5L, file);
        Path storedPath = tempDir.resolve(storedImage.storagePath());

        storageService.deleteStoredFile(storedImage.storagePath());

        assertThat(Files.exists(storedPath)).isFalse();
    }
}
