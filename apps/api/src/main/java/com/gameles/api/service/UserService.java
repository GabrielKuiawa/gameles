package com.gameles.api.service;

import com.gameles.api.dto.CreateUserRequest;
import com.gameles.api.entity.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class UserService {
    private final ConcurrentHashMap<Long, User> users = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();

    public List<User> findAll() {
        return users.values().stream().sorted(Comparator.comparing(User::getId)).toList();
    }

    public User findById(Long id) {
        User user = users.get(id);
        if (user == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        return user;
    }

    public User create(CreateUserRequest request) {
        if (request == null || isBlank(request.name()) || isBlank(request.email())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and email are required");
        }
        boolean emailExists = users.values().stream()
                .anyMatch(user -> user.getEmail().equalsIgnoreCase(request.email().trim()));
        if (emailExists) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");

        long id = ids.incrementAndGet();
        User user = new User(id, request.name().trim(), request.email().trim(), Instant.now());
        users.put(id, user);
        return user;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
