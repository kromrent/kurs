package com.coursework.restaurantbooking.service;

import com.coursework.restaurantbooking.dto.auth.LoginRequest;
import com.coursework.restaurantbooking.dto.auth.LoginResponse;
import com.coursework.restaurantbooking.dto.auth.RegisterRequest;
import com.coursework.restaurantbooking.entity.Client;
import com.coursework.restaurantbooking.entity.Role;
import com.coursework.restaurantbooking.entity.UserAccount;
import com.coursework.restaurantbooking.exception.BusinessException;
import com.coursework.restaurantbooking.exception.NotFoundException;
import com.coursework.restaurantbooking.repository.ClientRepository;
import com.coursework.restaurantbooking.repository.UserAccountRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserAccountRepository userAccountRepository;
    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserAccountRepository userAccountRepository,
            ClientRepository clientRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.userAccountRepository = userAccountRepository;
        this.clientRepository = clientRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        String phone = request.phone().trim();

        if (userAccountRepository.existsByUsername(email) || clientRepository.existsByEmail(email)) {
            throw new BusinessException("User with this email already exists");
        }

        Client client = new Client();
        client.setFullName(request.fullName().trim());
        client.setPhone(phone);
        client.setEmail(email);
        clientRepository.save(client);

        UserAccount userAccount = new UserAccount();
        userAccount.setUsername(email);
        userAccount.setPassword(passwordEncoder.encode(request.password()));
        userAccount.setRole(Role.CLIENT);
        userAccount.setClient(client);
        userAccountRepository.save(userAccount);

        return toLoginResponse(userAccount);
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
        );

        UserAccount userAccount = userAccountRepository.findByUsername(request.username())
                .orElseThrow(() -> new NotFoundException("User not found"));

        return toLoginResponse(userAccount);
    }

    private LoginResponse toLoginResponse(UserAccount userAccount) {
        return new LoginResponse(
                jwtService.generateToken(userAccount),
                userAccount.getUsername(),
                userAccount.getRole().name(),
                userAccount.getClient() != null ? userAccount.getClient().getId() : null
        );
    }
}
