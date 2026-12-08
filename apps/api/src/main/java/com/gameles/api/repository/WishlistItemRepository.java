package com.gameles.api.repository;

import com.gameles.api.entity.WishlistItem;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findAllByUser_IdOrderByIdAsc(Long userId);

    Optional<WishlistItem> findByUser_IdAndGame_Id(Long userId, Long gameId);
}
