package com.gameles.api.service;

import com.gameles.api.dto.CreateGenreRequest;
import com.gameles.api.entity.Genre;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class GenreService {
    private final ConcurrentHashMap<Long, Genre> genres = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();

    public List<Genre> findAll() {
        return genres.values().stream().sorted(Comparator.comparing(Genre::getId)).toList();
    }

    public Genre findById(Long id) {
        Genre genre = genres.get(id);
        if (genre == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Genre not found");
        return genre;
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
