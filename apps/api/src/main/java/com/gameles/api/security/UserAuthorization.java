package com.gameles.api.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component("userAuthorization")
public class UserAuthorization {
    public boolean isCurrentUser(Long userId, Authentication authentication) {
        if (!(authentication instanceof JwtAuthenticationToken jwtAuthentication)) return false;
        Number tokenUserId = jwtAuthentication.getToken().getClaim("userId");
        return tokenUserId != null && tokenUserId.longValue() == userId;
    }
}
