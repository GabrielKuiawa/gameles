package com.gameles.api.service;

import com.gameles.api.dto.CreateGenreRequest;
import com.gameles.api.entity.Genre;
import com.gameles.api.repository.GenreRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import tools.jackson.databind.JsonNode;

@Service
public class GenreService {
    private final GenreRepository genreRepository;
    private final RawgGameService rawgGameService;

    public GenreService(GenreRepository genreRepository, RawgGameService rawgGameService) {
        this.genreRepository = genreRepository;
        this.rawgGameService = rawgGameService;
    }

    public JsonNode findAll(Map<String, String> queryParameters) {
        return rawgGameService.findGenres(queryParameters);
    }

    public Genre findById(Long id) {
        return genreRepository.findByExternalId(id.toString())
                .or(() -> genreRepository.findById(id)).orElseGet(() -> {
            Genre rawgGenre = rawgGameService.findGenreById(id);
            return genreRepository.save(rawgGenre);
        });
    }

    public Genre create(CreateGenreRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Genre name is required");
        }
        Genre genre = new Genre(null, null, request.name().trim(), request.imageBackground());
        return genreRepository.save(genre);
    }
}
