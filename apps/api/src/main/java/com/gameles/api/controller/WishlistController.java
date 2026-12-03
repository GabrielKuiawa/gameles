package com.gameles.api.controller;

import com.gameles.api.entity.WishlistItem;
import com.gameles.api.service.WishlistService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/wishlist")
@PreAuthorize("@userAuthorization.isCurrentUser(#userId, authentication)")
public class WishlistController {
    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) { this.wishlistService = wishlistService; }

    @GetMapping
    public List<WishlistItem> findByUserId(@PathVariable Long userId) {
        return wishlistService.findByUserId(userId);
    }

    @PostMapping("/{gameId}")
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistItem add(@PathVariable Long userId, @PathVariable Long gameId) {
        return wishlistService.add(userId, gameId);
    }

    @DeleteMapping("/{gameId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long userId, @PathVariable Long gameId) {
        wishlistService.remove(userId, gameId);
    }
}
