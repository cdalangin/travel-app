package com.travel.service;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.jayway.jsonpath.JsonPath;
import com.travel.TestCities;

import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(properties =
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://example.com/test-issuer")
@AutoConfigureMockMvc
@Testcontainers
@Import(TestCities.class)
class TripGraphQlTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder;

    @Autowired
    MockMvc mockMvc;

    private ResultActions send(String query) throws Exception {
        return mockMvc.perform(post("/graphql")
            .with(jwt().jwt(j -> j.subject("graphql-owner")))
            .contentType(MediaType.APPLICATION_JSON)
            .content(JsonMapper.builder().build().writeValueAsString(Map.of("query", query))))
            .andExpect(jsonPath("$.errors").doesNotExist());
    }

    @Test
    void createsAMultiCityTripAndSearchesIt() throws Exception {
        String created = send("""
            mutation { createTrip(input: {title: "Japan", type: SOLO, startDate: "2026-05-01",
              endDate: "2026-05-05", destinations: [
                {placeId: "tokyo", arrivalDate: "2026-05-01", departureDate: "2026-05-03"},
                {placeId: "kyoto", arrivalDate: "2026-05-03", departureDate: "2026-05-05"}]})
              { id destinations { id city countryCode arrivalDate latitude } items { id } } }
            """)
            .andExpect(jsonPath("$.data.createTrip.destinations[1].city").value("Kyoto"))
            .andReturn().getResponse().getContentAsString();
        String tripId = JsonPath.read(created, "$.data.createTrip.id");
        String destinationId = JsonPath.read(created, "$.data.createTrip.destinations[0].id");

        send("{ myTrips { destinations { city } items { id } } }")
            .andExpect(jsonPath("$.data.myTrips[0].destinations[0].city").value("Tokyo"));
        send("{ trip(id: \"" + tripId + "\") { destinations { placeId departureDate } } }")
            .andExpect(jsonPath("$.data.trip.destinations[0].departureDate").value("2026-05-03"));
        send("""
            mutation { updateTrip(id: "%s", input: {title: "Japan", type: SOLO, startDate: "2026-05-01",
              endDate: "2026-05-05", destinations: [
                {placeId: "kyoto", arrivalDate: "2026-05-01", departureDate: "2026-05-05"}]})
              { destinations { id city } } }
            """.formatted(tripId))
            .andExpect(jsonPath("$.data.updateTrip.destinations[0].id").isNotEmpty());

        send("{ citySearch(query: \"to\") { placeId city country latitude longitude } }")
            .andExpect(jsonPath("$.data.citySearch[0].city").value("Tokyo"));
        send("""
            { flightSearch(origin: "JFK", destination: "HND", date: "2026-05-01", travelers: 2)
              { airline departure arrival totalPrice stops } }
            """)
            .andExpect(jsonPath("$.data.flightSearch.length()").value(3));

        String trip = send("{ trip(id: \"" + tripId + "\") { destinations { id } } }")
            .andReturn().getResponse().getContentAsString();
        destinationId = JsonPath.read(trip, "$.data.trip.destinations[0].id");
        send("{ hotelSearch(tripId: \"%s\", destinationId: \"%s\", guests: 2) { name checkIn totalPrice } }"
            .formatted(tripId, destinationId))
            .andExpect(jsonPath("$.data.hotelSearch").isArray());
    }
}
