package com.gameles.api.dto;

import java.time.LocalDate;
import java.util.Set;

public record CreateGameRequest(
        String externalId,
        String name,
        String backgroundImage,
        String description,
        LocalDate released,
        Double rating,
        Set<Long> genreIds) {}
