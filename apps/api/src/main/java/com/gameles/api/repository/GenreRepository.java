package com.gameles.api.repository;

import com.gameles.api.entity.Genre;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GenreRepository extends JpaRepository<Genre, Long> {
    Optional<Genre> findByExternalId(String externalId);
}
