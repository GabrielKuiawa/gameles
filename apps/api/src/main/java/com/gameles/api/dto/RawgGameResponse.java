package com.gameles.api.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgGameResponse(
        Long id,
        String name,
        @JsonProperty("background_image") String backgroundImage,
        String description,
        String released,
        Double rating,
        List<RawgGenreResponse> genres) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record RawgGenreResponse(
            Long id,
            String name,
            @JsonProperty("image_background") String imageBackground) {}
}
