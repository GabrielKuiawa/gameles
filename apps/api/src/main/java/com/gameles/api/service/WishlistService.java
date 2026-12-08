package com.gameles.api.service;

import com.gameles.api.entity.WishlistItem;
import com.gameles.api.repository.WishlistItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
public class WishlistService {
    private final WishlistItemRepository wishlistItemRepository;
    private final UserService userService;
    private final GameService gameService;

    public WishlistService(WishlistItemRepository wishlistItemRepository,
                           UserService userService, GameService gameService) {
        this.wishlistItemRepository = wishlistItemRepository;
        this.userService = userService;
        this.gameService = gameService;
    }

    public List<WishlistItem> findByUserId(Long userId) {
        userService.findById(userId);
        return wishlistItemRepository.findAllByUser_IdOrderByIdAsc(userId);
    }

    public WishlistItem add(Long userId, Long gameId) {
        var user = userService.findById(userId);
        var game = gameService.findById(gameId);
        if (wishlistItemRepository.findByUser_IdAndGame_Id(userId, game.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Game is already in this wishlist");
        }

        WishlistItem item = new WishlistItem(null, user, game, Instant.now());
        return wishlistItemRepository.save(item);
    }

    public void remove(Long userId, Long gameId) {
        var game = gameService.findById(gameId);
        WishlistItem item = wishlistItemRepository.findByUser_IdAndGame_Id(userId, game.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Wishlist item not found"));
        wishlistItemRepository.delete(item);
    }
}
