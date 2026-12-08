package com.gameles.api.controller;

import com.gameles.api.service.RawgGameService;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/platforms")
public class PlatformController {
    private final RawgGameService rawgGameService;

    public PlatformController(RawgGameService rawgGameService) {
        this.rawgGameService = rawgGameService;
    }

    @GetMapping
    public JsonNode findAll(@RequestParam Map<String, String> queryParameters) {
        return rawgGameService.findPlatforms(queryParameters);
    }

    @GetMapping("/{id}")
    public JsonNode findById(@PathVariable Long id) {
        return rawgGameService.getPlatformDetails(id);
    }
}
