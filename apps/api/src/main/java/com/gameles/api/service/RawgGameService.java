package com.gameles.api.service;

import com.gameles.api.dto.RawgGameResponse;
import com.gameles.api.dto.RawgGenreResponse;
import com.gameles.api.entity.Game;
import com.gameles.api.entity.Genre;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.web.util.UriComponentsBuilder;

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
        RawgGameResponse response = get("/games/{id}", Map.of(), RawgGameResponse.class, id);
        if (response == null || response.id() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "RAWG returned an empty game response");
        }
        return toGame(response);
    }

    public JsonNode getGameDetails(Long id) {
        return get("/games/{id}", Map.of(), JsonNode.class, id);
    }

    public JsonNode findGames(Map<String, String> queryParameters) {
        Map<String, String> parameters = new HashMap<>();
        parameters.put("page", "1");
        parameters.put("page_size", "20");
        if (queryParameters != null) {
            queryParameters.forEach((key, value) -> {
                if (value != null && !key.equalsIgnoreCase("key")) parameters.put(key, value);
            });
        }
        return getPaginated("/games", parameters);
    }

    public JsonNode findGenres(Map<String, String> queryParameters) {
        return getPaginated("/genres", safeQueryParameters(queryParameters));
    }

    public JsonNode findPlatforms(Map<String, String> queryParameters) {
        return getPaginated("/platforms", safeQueryParameters(queryParameters));
    }

    public JsonNode getPlatformDetails(Long id) {
        return get("/platforms/{id}", Map.of(), JsonNode.class, id);
    }

    public Genre findGenreById(Long id) {
        RawgGenreResponse response = get("/genres/{id}", Map.of(), RawgGenreResponse.class, id);
        if (response == null || response.id() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "RAWG returned an empty genre response");
        }
        return new Genre(null, response.id().toString(), response.name(), response.imageBackground());
    }

    public JsonNode getGenreDetails(Long id) {
        return get("/genres/{id}", Map.of(), JsonNode.class, id);
    }

    public JsonNode findScreenshots(Long gameId, Map<String, String> queryParameters) {
        return getPaginated("/games/{id}/screenshots", safeQueryParameters(queryParameters), gameId);
    }

    public JsonNode findMovies(Long gameId) {
        return getPaginated("/games/{id}/movies", Map.of(), gameId);
    }

    public JsonNode findReviews(Long gameId, Map<String, String> queryParameters) {
        return getPaginated("/games/{id}/reviews", safeQueryParameters(queryParameters), gameId);
    }

    private JsonNode getPaginated(String path, Map<String, String> parameters, Object... pathVariables) {
        JsonNode response = get(path, parameters, JsonNode.class, pathVariables);
        if (!(response instanceof ObjectNode paginatedResponse)) return response;

        rewritePaginationLink(paginatedResponse, "next");
        rewritePaginationLink(paginatedResponse, "previous");
        return paginatedResponse;
    }

    private void rewritePaginationLink(ObjectNode response, String linkName) {
        JsonNode link = response.get(linkName);
        if (link == null || !link.isTextual()) return;

        String rawgUrl = link.stringValue();
        String page = UriComponentsBuilder.fromUriString(rawgUrl).build()
                .getQueryParams().getFirst("page");
        var apiUrl = ServletUriComponentsBuilder.fromCurrentRequestUri().replaceQuery(null);
        var attributes = RequestContextHolder.getRequestAttributes();
        int currentPage = 1;
        if (attributes instanceof ServletRequestAttributes servletAttributes) {
            var request = servletAttributes.getRequest();
            try {
                currentPage = Integer.parseInt(request.getParameter("page"));
            } catch (NumberFormatException ignored) {
                // The first page defaults to 1.
            }
            request.getParameterMap().forEach((name, values) -> {
                if (!name.equalsIgnoreCase("key") && !name.equalsIgnoreCase("page")) {
                    for (String value : values) apiUrl.queryParam(name, value);
                }
            });
        }
        if (page == null) {
            page = Integer.toString("previous".equals(linkName)
                    ? Math.max(1, currentPage - 1) : currentPage + 1);
        }
        apiUrl.queryParam("page", page);
        response.put(linkName, apiUrl.build().toUriString());
    }

    private Map<String, String> safeQueryParameters(Map<String, String> queryParameters) {
        Map<String, String> parameters = new HashMap<>();
        if (queryParameters != null) {
            queryParameters.forEach((key, value) -> {
                if (value != null && !key.equalsIgnoreCase("key")) parameters.put(key, value);
            });
        }
        return parameters;
    }

    private <T> T get(String path, Map<String, String> parameters, Class<T> responseType, Object... pathVariables) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Configure RAWG_API_KEY in the API run configuration");
        }

        try {
            T response = restClient.get()
                    .uri(uriBuilder -> {
                        var builder = uriBuilder.path(path).queryParam("key", apiKey);
                        parameters.forEach((key, value) -> builder.queryParam(key, value));
                        return builder.build(pathVariables);
                    })
                    .retrieve()
                    .body(responseType);
            if (response == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "RAWG returned an empty response");
            return response;
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 404) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found in RAWG");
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
        return new Game(null, response.id().toString(), response.name(), response.backgroundImage(),
                response.description(), parseReleasedDate(response.released()), response.rating(), Set.of());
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
