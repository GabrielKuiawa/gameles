package com.gameles.api.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgGameResponse(
        Long id,
        String name,
        @JsonProperty("background_image") String backgroundImage,
        String description,
        String released,
        Double rating) {}
