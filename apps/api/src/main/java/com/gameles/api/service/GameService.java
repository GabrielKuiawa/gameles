package com.gameles.api.service;

import com.gameles.api.dto.CreateGameRequest;
import com.gameles.api.entity.Game;
import com.gameles.api.repository.GameRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import tools.jackson.databind.JsonNode;

@Service
public class GameService {
    private final GameRepository gameRepository;
    private final GenreService genreService;
    private final RawgGameService rawgGameService;

    public GameService(GameRepository gameRepository, GenreService genreService, RawgGameService rawgGameService) {
        this.gameRepository = gameRepository;
        this.genreService = genreService;
        this.rawgGameService = rawgGameService;
    }

    public JsonNode findAll(Map<String, String> queryParameters) {
        return rawgGameService.findGames(queryParameters);
    }

    public Game findById(Long id) {
        return gameRepository.findByExternalId(id.toString())
                .or(() -> gameRepository.findById(id)).orElseGet(() -> {
            Game rawgGame = rawgGameService.findById(id);
            return gameRepository.save(rawgGame);
        });
    }

    public Game create(CreateGameRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Game name is required");
        }
        Set<com.gameles.api.entity.Genre> genres = request.genreIds() == null ? Set.of()
                : request.genreIds().stream().map(genreService::findById).collect(Collectors.toSet());
        Game game = new Game(null, request.externalId(), request.name().trim(), request.backgroundImage(),
                request.description(), request.released(), request.rating(), genres);
        return gameRepository.save(game);
    }
}
