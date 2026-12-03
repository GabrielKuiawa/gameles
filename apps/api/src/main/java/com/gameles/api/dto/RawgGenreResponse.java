package com.gameles.api.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgGenreResponse(
        Long id,
        String name,
        @JsonProperty("image_background") String imageBackground) {}
