package com.gameles.api.repository;

import com.gameles.api.entity.Game;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GameRepository extends JpaRepository<Game, Long> {
    Optional<Game> findByExternalId(String externalId);
}
