package com.gameles.api.service;

import com.gameles.api.dto.CreateScreenshotRequest;
import com.gameles.api.entity.Screenshot;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import tools.jackson.databind.JsonNode;

@Service
public class ScreenshotService {
    private final ConcurrentHashMap<Long, Screenshot> screenshots = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final GameService gameService;
    private final RawgGameService rawgGameService;

    public ScreenshotService(GameService gameService, RawgGameService rawgGameService) {
        this.gameService = gameService;
        this.rawgGameService = rawgGameService;
    }

    public JsonNode findByGameId(Long gameId, Map<String, String> queryParameters) {
        return rawgGameService.findScreenshots(gameId, queryParameters);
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
