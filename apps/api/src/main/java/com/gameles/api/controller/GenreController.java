package com.gameles.api.controller;

import com.gameles.api.dto.CreateGenreRequest;
import com.gameles.api.entity.Genre;
import com.gameles.api.service.GenreService;
import com.gameles.api.service.RawgGameService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/genres")
public class GenreController {
    private final GenreService genreService;
    private final RawgGameService rawgGameService;

    public GenreController(GenreService genreService, RawgGameService rawgGameService) {
        this.genreService = genreService;
        this.rawgGameService = rawgGameService;
    }

    @GetMapping
    public JsonNode findAll(@RequestParam Map<String, String> queryParameters) {
        return genreService.findAll(queryParameters);
    }

    @GetMapping("/{id}")
    public JsonNode findById(@PathVariable Long id) { return rawgGameService.getGenreDetails(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Genre create(@RequestBody CreateGenreRequest request) { return genreService.create(request); }
}
