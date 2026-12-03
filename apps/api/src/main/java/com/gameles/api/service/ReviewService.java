package com.gameles.api.service;

import com.gameles.api.dto.CreateReviewRequest;
import com.gameles.api.entity.Review;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class ReviewService {
    private final ConcurrentHashMap<Long, Review> reviews = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();
    private final GameService gameService;

    public ReviewService(GameService gameService) { this.gameService = gameService; }

    public List<Review> findByGameId(Long gameId) {
        gameService.findById(gameId);
        return reviews.values().stream().filter(review -> review.getGameId().equals(gameId))
                .sorted(Comparator.comparing(Review::getId)).toList();
    }

    public Review create(Long gameId, CreateReviewRequest request) {
        gameService.findById(gameId);
        if (request == null || request.text() == null || request.text().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Review text is required");
        }
        if (request.rating() == null || request.rating() < 0 || request.rating() > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 0 and 5");
        }
        long id = ids.incrementAndGet();
        Review review = new Review(id, gameService.findById(gameId), request.authorName(), request.text().trim(),
                request.rating(), Instant.now());
        reviews.put(id, review);
        return review;
    }
}
