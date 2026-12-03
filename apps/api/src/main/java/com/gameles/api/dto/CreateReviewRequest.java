package com.gameles.api.dto;

public record CreateReviewRequest(String authorName, String text, Integer rating) {}
