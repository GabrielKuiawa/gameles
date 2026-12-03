package com.gameles.api.controller;

import com.gameles.api.dto.CreateGameRequest;
import com.gameles.api.dto.CreateMovieRequest;
import com.gameles.api.dto.CreateReviewRequest;
import com.gameles.api.dto.CreateScreenshotRequest;
import com.gameles.api.entity.Game;
import com.gameles.api.entity.Movie;
import com.gameles.api.entity.Review;
import com.gameles.api.entity.Screenshot;
import com.gameles.api.service.GameService;
import com.gameles.api.service.MovieService;
import com.gameles.api.service.RawgGameService;
import com.gameles.api.service.ReviewService;
import com.gameles.api.service.ScreenshotService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/games")
public class GameController {
    private final GameService gameService;
    private final ReviewService reviewService;
    private final ScreenshotService screenshotService;
    private final MovieService movieService;
    private final RawgGameService rawgGameService;

    public GameController(GameService gameService, ReviewService reviewService,
                          ScreenshotService screenshotService, MovieService movieService,
                          RawgGameService rawgGameService) {
        this.gameService = gameService;
        this.reviewService = reviewService;
        this.screenshotService = screenshotService;
        this.movieService = movieService;
        this.rawgGameService = rawgGameService;
    }

    @GetMapping
    public JsonNode findAll(@RequestParam Map<String, String> queryParameters) {
        return gameService.findAll(queryParameters);
    }

    @GetMapping("/{id}")
    public JsonNode findById(@PathVariable Long id) { return rawgGameService.getGameDetails(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Game create(@RequestBody CreateGameRequest request) { return gameService.create(request); }

    @GetMapping("/{gameId}/reviews")
    public JsonNode findReviews(@PathVariable Long gameId, @RequestParam Map<String, String> queryParameters) {
        return reviewService.findByGameId(gameId, queryParameters);
    }

    @PostMapping("/{gameId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public Review createReview(@PathVariable Long gameId, @RequestBody CreateReviewRequest request) {
        return reviewService.create(gameId, request);
    }

    @GetMapping("/{gameId}/screenshots")
    public JsonNode findScreenshots(@PathVariable Long gameId, @RequestParam Map<String, String> queryParameters) {
        return screenshotService.findByGameId(gameId, queryParameters);
    }

    @PostMapping("/{gameId}/screenshots")
    @ResponseStatus(HttpStatus.CREATED)
    public Screenshot createScreenshot(@PathVariable Long gameId, @RequestBody CreateScreenshotRequest request) {
        return screenshotService.create(gameId, request);
    }

    @GetMapping("/{gameId}/movies")
    public JsonNode findMovies(@PathVariable Long gameId) { return movieService.findByGameId(gameId); }

    @PostMapping("/{gameId}/movies")
    @ResponseStatus(HttpStatus.CREATED)
    public Movie createMovie(@PathVariable Long gameId, @RequestBody CreateMovieRequest request) {
        return movieService.create(gameId, request);
    }
}
