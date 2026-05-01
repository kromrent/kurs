package com.coursework.restaurantbooking.config;

import com.coursework.restaurantbooking.entity.Client;
import com.coursework.restaurantbooking.entity.DiningTable;
import com.coursework.restaurantbooking.entity.Dish;
import com.coursework.restaurantbooking.entity.Reservation;
import com.coursework.restaurantbooking.entity.ReservationStatus;
import com.coursework.restaurantbooking.entity.Restaurant;
import com.coursework.restaurantbooking.entity.Role;
import com.coursework.restaurantbooking.entity.UserAccount;
import com.coursework.restaurantbooking.repository.ClientRepository;
import com.coursework.restaurantbooking.repository.DiningTableRepository;
import com.coursework.restaurantbooking.repository.DishRepository;
import com.coursework.restaurantbooking.repository.ReservationRepository;
import com.coursework.restaurantbooking.repository.RestaurantRepository;
import com.coursework.restaurantbooking.repository.UserAccountRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.LinkedHashSet;
import java.util.List;
import org.springframework.core.annotation.Order;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    @Order(1)
    public CommandLineRunner seedDatabase(
            RestaurantRepository restaurantRepository,
            DiningTableRepository diningTableRepository,
            DishRepository dishRepository,
            ClientRepository clientRepository,
            UserAccountRepository userAccountRepository,
            ReservationRepository reservationRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (restaurantRepository.count() > 0 || userAccountRepository.count() > 0) {
                return;
            }

            Restaurant aurora = new Restaurant();
            aurora.setName("Aurora Grill");
            aurora.setAddress("12 Turgeneva St.");
            aurora.setCuisine("European");
            aurora.setWorkingHours("10:00 - 23:00");
            aurora.setRating(new BigDecimal("4.7"));

            Restaurant volga = new Restaurant();
            volga.setName("Volga Terrace");
            volga.setAddress("44 Naberezhnaya St.");
            volga.setCuisine("Mediterranean");
            volga.setWorkingHours("09:00 - 22:30");
            volga.setRating(new BigDecimal("4.5"));

            restaurantRepository.saveAll(List.of(aurora, volga));

            DiningTable a1 = createTable(aurora, "A1", 2, "Window");
            DiningTable a2 = createTable(aurora, "A2", 4, "Center hall");
            DiningTable a3 = createTable(aurora, "VIP-1", 6, "VIP room");
            DiningTable v1 = createTable(volga, "B1", 2, "Terrace");
            DiningTable v2 = createTable(volga, "B2", 4, "Main hall");

            diningTableRepository.saveAll(List.of(a1, a2, a3, v1, v2));

            Dish steak = createDish(aurora, "Ribeye Steak", "Steak with pepper sauce", new BigDecimal("18.90"), 740);
            Dish pasta = createDish(aurora, "Seafood Pasta", "Pasta with shrimps and cream sauce", new BigDecimal("12.50"), 560);
            Dish salad = createDish(volga, "Greek Salad", "Fresh vegetables with feta", new BigDecimal("8.20"), 280);
            Dish fish = createDish(volga, "Baked Sea Bass", "Sea bass with lemon and herbs", new BigDecimal("15.40"), 490);

            dishRepository.saveAll(List.of(steak, pasta, salad, fish));

            Client annaClient = new Client();
            annaClient.setFullName("Anna Petrova");
            annaClient.setPhone("+79990000001");
            annaClient.setEmail("anna@example.com");
            clientRepository.save(annaClient);

            Client ivanClient = new Client();
            ivanClient.setFullName("Ivan Smirnov");
            ivanClient.setPhone("+79990000002");
            ivanClient.setEmail("ivan@example.com");
            clientRepository.save(ivanClient);

            userAccountRepository.save(createUser("admin", "admin123", Role.ADMIN, null, passwordEncoder));
            userAccountRepository.save(createUser("manager", "manager123", Role.MANAGER, null, passwordEncoder));
            userAccountRepository.save(createUser("anna@example.com", "client123", Role.CLIENT, annaClient, passwordEncoder));
            userAccountRepository.save(createUser("ivan@example.com", "client123", Role.CLIENT, ivanClient, passwordEncoder));

            Reservation reservation = new Reservation();
            reservation.setDiningTable(a2);
            reservation.setClient(annaClient);
            reservation.setReservationDate(LocalDate.now().plusDays(1));
            reservation.setStartTime(LocalTime.of(18, 0));
            reservation.setEndTime(LocalTime.of(20, 0));
            reservation.setGuestCount(3);
            reservation.setComment("Birthday dinner");
            reservation.setStatus(ReservationStatus.CONFIRMED);
            reservation.setDishes(new LinkedHashSet<>(List.of(steak, pasta)));
            reservationRepository.save(reservation);
        };
    }

    private DiningTable createTable(Restaurant restaurant, String number, int seats, String location) {
        DiningTable table = new DiningTable();
        table.setRestaurant(restaurant);
        table.setTableNumber(number);
        table.setSeats(seats);
        table.setLocation(location);
        return table;
    }

    private Dish createDish(Restaurant restaurant, String name, String description, BigDecimal price, int calories) {
        Dish dish = new Dish();
        dish.setRestaurant(restaurant);
        dish.setName(name);
        dish.setDescription(description);
        dish.setPrice(price);
        dish.setCalories(calories);
        return dish;
    }

    private UserAccount createUser(
            String username,
            String rawPassword,
            Role role,
            Client client,
            PasswordEncoder passwordEncoder
    ) {
        UserAccount userAccount = new UserAccount();
        userAccount.setUsername(username);
        userAccount.setPassword(passwordEncoder.encode(rawPassword));
        userAccount.setRole(role);
        userAccount.setClient(client);
        return userAccount;
    }
}
