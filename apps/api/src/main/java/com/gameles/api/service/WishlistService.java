package com.gameles.api.service;

import com.gameles.api.entity.WishlistItem;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class WishlistService {
    private final ConcurrentHashMap<Long, WishlistItem> items = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final UserService userService;
    private final GameService gameService;

    public WishlistService(UserService userService, GameService gameService) {
        this.userService = userService;
        this.gameService = gameService;
    }

    public List<WishlistItem> findByUserId(Long userId) {
        userService.findById(userId);
        return items.values().stream().filter(item -> item.getUserId().equals(userId))
                .sorted(Comparator.comparing(WishlistItem::getId)).toList();
    }

    public WishlistItem add(Long userId, Long gameId) {
        userService.findById(userId);
        gameService.findById(gameId);
        boolean alreadyAdded = items.values().stream()
                .anyMatch(item -> item.getUserId().equals(userId) && item.getGameId().equals(gameId));
        if (alreadyAdded) throw new ResponseStatusException(HttpStatus.CONFLICT, "Game is already in this wishlist");

        long id = ids.incrementAndGet();
        WishlistItem item = new WishlistItem(id, userService.findById(userId), gameService.findById(gameId), Instant.now());
        items.put(id, item);
        return item;
    }

    public void remove(Long userId, Long gameId) {
        boolean removed = items.values().removeIf(item -> item.getUserId().equals(userId) && item.getGameId().equals(gameId));
        if (!removed) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Wishlist item not found");
    }
}
