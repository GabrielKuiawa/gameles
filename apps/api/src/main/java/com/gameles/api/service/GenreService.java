package com.gameles.api.service;

import com.gameles.api.dto.CreateGenreRequest;
import com.gameles.api.entity.Genre;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import tools.jackson.databind.JsonNode;

@Service
public class GenreService {
    private final ConcurrentHashMap<Long, Genre> genres = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final RawgGameService rawgGameService;

    public GenreService(RawgGameService rawgGameService) { this.rawgGameService = rawgGameService; }

    public JsonNode findAll(Map<String, String> queryParameters) {
        return rawgGameService.findGenres(queryParameters);
    }

    public Genre findById(Long id) {
        Genre genre = genres.get(id);
        return genre == null ? rawgGameService.findGenreById(id) : genre;
    }

    public Genre create(CreateGenreRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Genre name is required");
        }
        long id = ids.incrementAndGet();
        Genre genre = new Genre(id, request.name().trim(), request.imageBackground());
        genres.put(id, genre);
        return genre;
    }
}
