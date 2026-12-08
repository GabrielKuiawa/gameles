package com.gameles.api.service;

import com.gameles.api.dto.CreateReviewRequest;
import com.gameles.api.entity.Review;
import com.gameles.api.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;
import tools.jackson.databind.JsonNode;

@Service
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final GameService gameService;
    private final RawgGameService rawgGameService;

    public ReviewService(ReviewRepository reviewRepository, GameService gameService, RawgGameService rawgGameService) {
        this.reviewRepository = reviewRepository;
        this.gameService = gameService;
        this.rawgGameService = rawgGameService;
    }

    public JsonNode findByGameId(Long gameId, Map<String, String> queryParameters) {
        return rawgGameService.findReviews(gameId, queryParameters);
    }

    public Review create(Long gameId, CreateReviewRequest request) {
        gameService.findById(gameId);
        if (request == null || request.text() == null || request.text().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Review text is required");
        }
        if (request.rating() == null || request.rating() < 0 || request.rating() > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 0 and 5");
        }
        Review review = new Review(null, gameService.findById(gameId), request.authorName(), request.text().trim(),
                request.rating(), Instant.now());
        return reviewRepository.save(review);
    }
}
