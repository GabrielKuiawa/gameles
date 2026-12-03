package com.gameles.api.service;

import com.gameles.api.dto.CreateMovieRequest;
import com.gameles.api.entity.Movie;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class MovieService {
    private final ConcurrentHashMap<Long, Movie> movies = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final GameService gameService;

    public MovieService(GameService gameService) { this.gameService = gameService; }

    public List<Movie> findByGameId(Long gameId) {
        gameService.findById(gameId);
        return movies.values().stream().filter(item -> item.getGameId().equals(gameId))
                .sorted(Comparator.comparing(Movie::getId)).toList();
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
