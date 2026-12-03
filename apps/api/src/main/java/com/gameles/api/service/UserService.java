package com.gameles.api.service;

import com.gameles.api.dto.CreateUserRequest;
import com.gameles.api.entity.User;
import com.gameles.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> findAll() {
        return userRepository.findAllByOrderByIdAsc();
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public User create(CreateUserRequest request) {
        if (request == null || isBlank(request.name()) || isBlank(request.email())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and email are required");
        }
        boolean emailExists = userRepository.existsByEmailIgnoreCase(request.email().trim());
        if (emailExists) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");

        User user = new User(null, request.name().trim(), request.email().trim(), Instant.now());
        return userRepository.save(user);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
