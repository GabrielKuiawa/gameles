package com.gameles.api.controller;

import com.gameles.api.dto.CreateUserRequest;
import com.gameles.api.entity.User;
import com.gameles.api.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) { this.userService = userService; }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> findAll() { return userService.findAll(); }

    @GetMapping("/{id}")
    @PreAuthorize("@userAuthorization.isCurrentUser(#id, authentication)")
    public User findById(@PathVariable Long id) { return userService.findById(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public User create(@RequestBody CreateUserRequest request) { return userService.create(request); }
}
