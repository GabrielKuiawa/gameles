package com.gameles.api.service;

import com.gameles.api.dto.CreateGameRequest;
import com.gameles.api.entity.Game;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import tools.jackson.databind.JsonNode;

@Service
public class GameService {
    private final ConcurrentHashMap<Long, Game> games = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final GenreService genreService;
    private final RawgGameService rawgGameService;

    public GameService(GenreService genreService, RawgGameService rawgGameService) {
        this.genreService = genreService;
        this.rawgGameService = rawgGameService;
    }

    public JsonNode findAll(Map<String, String> queryParameters) {
        return rawgGameService.findGames(queryParameters);
    }

    public Game findById(Long id) {
        Game game = games.get(id);
        return game == null ? rawgGameService.findById(id) : game;
    }

    public Game create(CreateGameRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Game name is required");
        }
        long id = ids.incrementAndGet();
        Set<com.gameles.api.entity.Genre> genres = request.genreIds() == null ? Set.of()
                : request.genreIds().stream().map(genreService::findById).collect(Collectors.toSet());
        Game game = new Game(id, request.externalId(), request.name().trim(), request.backgroundImage(),
                request.description(), request.released(), request.rating(), genres);
        games.put(id, game);
        return game;
    }
}
