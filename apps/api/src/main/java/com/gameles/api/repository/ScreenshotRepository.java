package com.gameles.api.repository;

import com.gameles.api.entity.Screenshot;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScreenshotRepository extends JpaRepository<Screenshot, Long> {
    List<Screenshot> findAllByGame_IdOrderByIdAsc(Long gameId);
}
