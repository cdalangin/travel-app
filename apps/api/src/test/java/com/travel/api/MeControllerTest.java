package com.travel.api;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest(properties =
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://example.com/test-issuer")
@AutoConfigureMockMvc
@Testcontainers
class UserControllerTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder; // stops Spring from trying to reach Cognito

    @Autowired
    MockMvc mockMvc;

    private static final String USER_QUERY = "{\"query\":\"{ user { id } }\"}";

    @Test
    void rejectsUnauthenticatedRequests() throws Exception {
        mockMvc.perform(post("/graphql")
                .contentType(MediaType.APPLICATION_JSON)
                .content(USER_QUERY))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void returnsSubjectForAuthenticatedUser() throws Exception {
        mockMvc.perform(post("/graphql")
                .with(jwt().jwt(j -> j.subject("user123")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(USER_QUERY))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.user.id").value("user123"));
    }
}