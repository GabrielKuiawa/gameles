package com.gameles.api.repository;

import com.gameles.api.entity.Movie;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findAllByGame_IdOrderByIdAsc(Long gameId);
}
