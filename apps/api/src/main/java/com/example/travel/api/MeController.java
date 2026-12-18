package com.example.travel.api;

import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;

@Controller
public class MeController {
    record User(String id) {}

    @QueryMapping
    User me(@AuthenticationPrincipal Jwt jwt) {
        return new User(jwt.getSubject());
    }
}