package com.travel.api;

import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;

@Controller
public class UserController {
    record User(String id) {}

    @QueryMapping
    User user(@AuthenticationPrincipal Jwt jwt) {
        return new User(jwt.getSubject());
    }
}