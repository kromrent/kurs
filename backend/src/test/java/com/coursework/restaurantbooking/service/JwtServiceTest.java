package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.entity.Client;
import com.coursework.restaurantbooking.entity.Role;
import com.coursework.restaurantbooking.entity.UserAccount;
import io.jsonwebtoken.Claims;
import java.util.Date;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService();

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(
                jwtService,
                "secret",
                "Q29tcGxleEFuZE5vdFNob3J0SmF2YVNwcmluZ0Jvb3RDb3Vyc2V3b3JrU2VjcmV0S2V5MTIzNDU2"
        );
        ReflectionTestUtils.setField(jwtService, "expirationMs", 86_400_000L);
    }

    @Test
    void generateTokenContainsUsernameRoleAndClientId() {
        Client client = new Client();
        client.setId(42L);

        UserAccount userAccount = new UserAccount();
        userAccount.setUsername("anna@example.com");
        userAccount.setRole(Role.CLIENT);
        userAccount.setClient(client);

        String token = jwtService.generateToken(userAccount);

        String role = jwtService.extractClaim(token, claims -> claims.get("role", String.class));
        Number clientId = jwtService.extractClaim(token, claims -> claims.get("clientId", Number.class));
        assertThat(jwtService.extractUsername(token)).isEqualTo("anna@example.com");
        assertThat(role).isEqualTo("CLIENT");
        assertThat(clientId.longValue()).isEqualTo(42L);
        Date expiration = jwtService.extractClaim(token, Claims::getExpiration);
        assertThat(expiration).isNotNull();
    }

    @Test
    void tokenIsValidForSameUsername() {
        UserAccount userAccount = new UserAccount();
        userAccount.setUsername("admin");
        userAccount.setRole(Role.ADMIN);

        String token = jwtService.generateToken(userAccount);
        UserDetails userDetails = User.withUsername("admin")
                .password("ignored")
                .roles("ADMIN")
                .build();

        assertThat(jwtService.isTokenValid(token, userDetails)).isTrue();
    }
}
