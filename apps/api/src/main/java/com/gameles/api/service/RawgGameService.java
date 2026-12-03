package com.gameles.api.service;

import com.gameles.api.dto.RawgGameResponse;
import com.gameles.api.entity.Game;
import com.gameles.api.entity.Genre;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RawgGameService {
    private final RestClient restClient;
    private final String apiKey;

    public RawgGameService(
            @Value("${rawg.base-url}") String baseUrl,
            @Value("${rawg.api-key:}") String apiKey) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
        this.apiKey = apiKey;
    }

    public Game findById(Long id) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Configure RAWG_API_KEY in the API run configuration");
        }

        try {
            RawgGameResponse response = restClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/games/{id}").queryParam("key", apiKey).build(id))
                    .retrieve()
                    .body(RawgGameResponse.class);

            if (response == null || response.id() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "RAWG returned an empty game response");
            }
            return toGame(response);
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 404) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found in RAWG");
            }
            if (exception.getStatusCode().value() == 401 || exception.getStatusCode().value() == 403) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "RAWG rejected the API key");
            }
            if (exception.getStatusCode().value() == 429) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "RAWG request limit reached");
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "RAWG request failed");
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not connect to RAWG");
        }
    }

    private Game toGame(RawgGameResponse response) {
        List<RawgGameResponse.RawgGenreResponse> rawgGenres =
                response.genres() == null ? List.of() : response.genres();
        Set<Genre> genres = rawgGenres.stream()
                .filter(genre -> genre.id() != null)
                .map(genre -> new Genre(genre.id(), genre.name(), genre.imageBackground()))
                .collect(Collectors.toSet());

        return new Game(response.id(), response.id().toString(), response.name(), response.backgroundImage(),
                response.description(), parseReleasedDate(response.released()), response.rating(), genres);
    }

    private LocalDate parseReleasedDate(String released) {
        if (released == null || released.isBlank()) return null;
        try {
            return LocalDate.parse(released);
        } catch (DateTimeParseException exception) {
            return null;
        }
    }
}
