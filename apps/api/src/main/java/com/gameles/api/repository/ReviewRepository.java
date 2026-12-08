package com.gameles.api.repository;

import com.gameles.api.entity.Review;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findAllByGame_IdOrderByIdAsc(Long gameId);
}
