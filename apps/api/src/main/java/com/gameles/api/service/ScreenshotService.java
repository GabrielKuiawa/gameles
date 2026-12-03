package com.gameles.api.service;

import com.gameles.api.dto.CreateScreenshotRequest;
import com.gameles.api.entity.Screenshot;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class ScreenshotService {
    private final ConcurrentHashMap<Long, Screenshot> screenshots = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final GameService gameService;

    public ScreenshotService(GameService gameService) { this.gameService = gameService; }

    public List<Screenshot> findByGameId(Long gameId) {
        gameService.findById(gameId);
        return screenshots.values().stream().filter(item -> item.getGameId().equals(gameId))
                .sorted(Comparator.comparing(Screenshot::getId)).toList();
    }

    public Screenshot create(Long gameId, CreateScreenshotRequest request) {
        gameService.findById(gameId);
        if (request == null || request.imageUrl() == null || request.imageUrl().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image URL is required");
        }
        long id = ids.incrementAndGet();
        Screenshot screenshot = new Screenshot(id, gameService.findById(gameId), request.imageUrl().trim(),
                request.width(), request.height());
        screenshots.put(id, screenshot);
        return screenshot;
    }
}
