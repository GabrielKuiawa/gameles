package com.gameles.api.repository;

import com.gameles.api.entity.User;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findAllByOrderByIdAsc();

    boolean existsByEmailIgnoreCase(String email);
}
