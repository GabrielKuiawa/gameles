package com.gameles.api.service;

import com.gameles.api.dto.CreateMovieRequest;
import com.gameles.api.entity.Movie;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import tools.jackson.databind.JsonNode;

@Service
public class MovieService {
    private final ConcurrentHashMap<Long, Movie> movies = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final GameService gameService;
    private final RawgGameService rawgGameService;

    public MovieService(GameService gameService, RawgGameService rawgGameService) {
        this.gameService = gameService;
        this.rawgGameService = rawgGameService;
    }

    public JsonNode findByGameId(Long gameId) {
        return rawgGameService.findMovies(gameId);
    }

    public Movie create(Long gameId, CreateMovieRequest request) {
        gameService.findById(gameId);
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Movie name is required");
        }
        long id = ids.incrementAndGet();
        Movie movie = new Movie(id, gameService.findById(gameId), request.name().trim(), request.previewUrl(),
                request.videoUrl());
        movies.put(id, movie);
        return movie;
    }
}
