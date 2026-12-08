package com.gameles.api.service;

import com.gameles.api.dto.CreateMovieRequest;
import com.gameles.api.entity.Movie;
import com.gameles.api.repository.MovieRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.databind.JsonNode;

@Service
public class MovieService {
    private final MovieRepository movieRepository;
    private final GameService gameService;
    private final RawgGameService rawgGameService;

    public MovieService(MovieRepository movieRepository, GameService gameService, RawgGameService rawgGameService) {
        this.movieRepository = movieRepository;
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
        Movie movie = new Movie(null, gameService.findById(gameId), request.name().trim(), request.previewUrl(),
                request.videoUrl());
        return movieRepository.save(movie);
    }
}
