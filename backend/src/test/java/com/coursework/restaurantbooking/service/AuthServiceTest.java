package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.auth.LoginResponse;
import com.coursework.restaurantbooking.dto.auth.RegisterRequest;
import com.coursework.restaurantbooking.entity.Client;
import com.coursework.restaurantbooking.entity.Role;
import com.coursework.restaurantbooking.entity.UserAccount;
import com.coursework.restaurantbooking.exception.BusinessException;
import com.coursework.restaurantbooking.repository.ClientRepository;
import com.coursework.restaurantbooking.repository.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private ClientRepository clientRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerNormalizesEmailAndStoresEncodedPassword() {
        RegisterRequest request = new RegisterRequest(
                "  Anna Petrova  ",
                "  +79990000000  ",
                "  ANNA@EXAMPLE.COM  ",
                "client123"
        );

        when(userAccountRepository.existsByUsername("anna@example.com")).thenReturn(false);
        when(clientRepository.existsByEmail("anna@example.com")).thenReturn(false);
        when(passwordEncoder.encode("client123")).thenReturn("encoded-password");
        when(jwtService.generateToken(any(UserAccount.class))).thenReturn("jwt-token");

        LoginResponse response = authService.register(request);

        ArgumentCaptor<Client> clientCaptor = ArgumentCaptor.forClass(Client.class);
        ArgumentCaptor<UserAccount> userCaptor = ArgumentCaptor.forClass(UserAccount.class);
        verify(clientRepository).save(clientCaptor.capture());
        verify(userAccountRepository).save(userCaptor.capture());

        Client savedClient = clientCaptor.getValue();
        UserAccount savedUser = userCaptor.getValue();

        assertThat(savedClient.getFullName()).isEqualTo("Anna Petrova");
        assertThat(savedClient.getPhone()).isEqualTo("+79990000000");
        assertThat(savedClient.getEmail()).isEqualTo("anna@example.com");
        assertThat(savedUser.getUsername()).isEqualTo("anna@example.com");
        assertThat(savedUser.getPassword()).isEqualTo("encoded-password");
        assertThat(savedUser.getRole()).isEqualTo(Role.CLIENT);
        assertThat(savedUser.getClient()).isSameAs(savedClient);
        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.username()).isEqualTo("anna@example.com");
    }

    @Test
    void registerRejectsDuplicateEmail() {
        RegisterRequest request = new RegisterRequest(
                "Anna Petrova",
                "+79990000000",
                "anna@example.com",
                "client123"
        );

        when(userAccountRepository.existsByUsername("anna@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(BusinessException.class)
                .hasMessage("User with this email already exists");
    }
}
