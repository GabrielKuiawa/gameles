package com.gameles.api.controller;

import com.gameles.api.dto.CreateGenreRequest;
import com.gameles.api.entity.Genre;
import com.gameles.api.service.GenreService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/genres")
public class GenreController {
    private final GenreService genreService;

    public GenreController(GenreService genreService) { this.genreService = genreService; }

    @GetMapping
    public List<Genre> findAll() { return genreService.findAll(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Genre create(@RequestBody CreateGenreRequest request) { return genreService.create(request); }
}
