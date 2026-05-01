package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.exception.BusinessException;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class RestaurantImageStorageService {

    private final Path mediaRoot;

    public RestaurantImageStorageService(@Value("${app.media.storage-path:./uploads}") String mediaStoragePath) {
        this.mediaRoot = Paths.get(mediaStoragePath).toAbsolutePath().normalize();
        try {
            Files.createDirectories(mediaRoot.resolve("restaurants"));
        } catch (IOException exception) {
            throw new UncheckedIOException("Failed to initialize media storage", exception);
        }
    }

    public StoredRestaurantImage storeRestaurantImage(Long restaurantId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Image file is empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new BusinessException("Only image files are supported");
        }

        String originalFileName = file.getOriginalFilename() == null ? "image" : file.getOriginalFilename().trim();
        String extension = extractExtension(originalFileName);
        String storedFileName = UUID.randomUUID() + extension;

        Path restaurantDirectory = mediaRoot.resolve("restaurants").resolve(String.valueOf(restaurantId)).normalize();
        Path storedPath = restaurantDirectory.resolve(storedFileName).normalize();

        try {
            Files.createDirectories(restaurantDirectory);
            Files.copy(file.getInputStream(), storedPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException exception) {
            throw new UncheckedIOException("Failed to store restaurant image", exception);
        }

        String relativePath = "restaurants/" + restaurantId + "/" + storedFileName;
        return new StoredRestaurantImage(
                "/media/" + relativePath.replace('\\', '/'),
                relativePath.replace('\\', '/'),
                originalFileName
        );
    }

    public void deleteStoredFile(String relativeStoragePath) {
        if (relativeStoragePath == null || relativeStoragePath.isBlank()) {
            return;
        }

        Path target = mediaRoot.resolve(relativeStoragePath).normalize();
        if (!target.startsWith(mediaRoot)) {
            return;
        }

        try {
            Files.deleteIfExists(target);
        } catch (IOException exception) {
            throw new UncheckedIOException("Failed to delete restaurant image", exception);
        }
    }

    public record StoredRestaurantImage(
            String publicUrl,
            String storagePath,
            String originalFileName
    ) {
    }

    private String extractExtension(String originalFileName) {
        int dotIndex = originalFileName.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == originalFileName.length() - 1) {
            return ".jpg";
        }

        String extension = originalFileName.substring(dotIndex).toLowerCase(Locale.ROOT);
        if (extension.length() > 10) {
            return ".jpg";
        }

        return extension;
    }
}
