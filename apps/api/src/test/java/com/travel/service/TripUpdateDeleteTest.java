package com.travel.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.travel.TestCities;
import com.travel.exception.InvalidInputException;
import com.travel.model.CategoryType;
import com.travel.model.CreateTripInput;
import com.travel.model.CreateTripItemInput;
import com.travel.model.Trip;
import com.travel.model.TripType;
import com.travel.repository.TripItemRepo;

@SpringBootTest(properties =
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://example.com/test-issuer")
@Testcontainers
@Import(TestCities.class)
class TripUpdateDeleteTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder;

    @Autowired
    TripService tripService;

    @Autowired
    TripItemRepo tripItemRepo;

    private static final String OWNER = "owner";

    private UUID tripId;
    private UUID itemId;

    private static CreateTripInput input(String title, String start, String end) {
        return new CreateTripInput(title, TripType.WORK, start, end, null, TestCities.destinations(start, end));
    }

    @BeforeEach
    void createTripWithItem() {
        tripId = tripService.createTrip(OWNER,
            new CreateTripInput("Test", TripType.SOLO, "2026-05-01", "2026-05-05", 100.0,
                TestCities.destinations("2026-05-01", "2026-05-05"))).getId();
        itemId = tripService.createTripItem(OWNER, new CreateTripItemInput(
            tripId, "a", CategoryType.FOOD, null, null, "2026-05-03",
            null, null, null, null)).getId();
    }

    private Trip reload() {
        return tripService.getTripForOwner(tripId, OWNER).orElseThrow();
    }

    @Test
    void updateSavesEveryFieldAndKeepsItems() {
        tripService.updateTrip(OWNER, tripId, input(" New ", "2026-05-03", "2026-05-03"));

        Trip trip = reload();
        assertEquals("New", trip.getTitle());
        assertEquals(TripType.WORK, trip.getType());
        assertEquals(LocalDate.parse("2026-05-03"), trip.getStartDate());
        assertNull(trip.getBudget());
        assertEquals(1, trip.getItems().size());
    }

    @Test
    void updateRejectsDatesThatStrandItems() {
        assertThrows(InvalidInputException.class,
            () -> tripService.updateTrip(OWNER, tripId, input("New", "2026-05-04", "2026-05-05")));
        assertEquals("Test", reload().getTitle());
    }

    @Test
    void deleteRemovesTripAndItems() {
        tripService.deleteTrip(OWNER, tripId);

        assertFalse(tripService.getTripForOwner(tripId, OWNER).isPresent());
        assertFalse(tripItemRepo.existsById(itemId));
    }

    @Test
    void onlyTheOwnerCanUpdateOrDelete() {
        assertThrows(InvalidInputException.class,
            () -> tripService.updateTrip("someone-else", tripId, input("New", "2026-05-01", "2026-05-05")));
        assertThrows(InvalidInputException.class, () -> tripService.deleteTrip("someone-else", tripId));
        assertEquals("Test", reload().getTitle());
    }
}
