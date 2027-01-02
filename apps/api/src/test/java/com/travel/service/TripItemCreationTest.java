package com.travel.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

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
import com.travel.model.TripItem;
import com.travel.model.TripType;

@SpringBootTest(properties =
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://example.com/test-issuer")
@Testcontainers
@Import(TestCities.class)
class TripItemCreationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder;

    @Autowired
    TripService tripService;

    private static final String OWNER = "owner";

    private java.util.UUID tripId;

    @BeforeEach
    void createTrip() {
        tripId = tripService.createTrip(OWNER,
            new CreateTripInput("Test", TripType.SOLO, "2026-05-01", "2026-05-03", null,
                TestCities.destinations("2026-05-01", "2026-05-03"))).getId();
    }

    private TripItem add(String owner, String title, String time, String description, String day) {
        return tripService.createTripItem(owner,
            new CreateTripItemInput(tripId, title, CategoryType.FOOD, time, description, day,
                null, null, null, null));
    }

    @Test
    void positionsCountSeparatelyPerDayAndForUnscheduled() {
        assertEquals(0, add(OWNER, "a", "19:00", null, "2026-05-01").getPosition());
        assertEquals(1, add(OWNER, "b", "08:00", null, "2026-05-01").getPosition());
        assertEquals(0, add(OWNER, "c", null, null, "2026-05-02").getPosition());
        assertEquals(0, add(OWNER, "d", null, null, null).getPosition());
        assertEquals(1, add(OWNER, "e", null, null, null).getPosition());
    }

    @Test
    void itemsComeBackByStartTimeWithUntimedOnesLast() {
        add(OWNER, "untimed first", null, null, "2026-05-01");
        add(OWNER, "evening", "19:00", null, "2026-05-01");
        add(OWNER, "untimed second", null, null, "2026-05-01");
        add(OWNER, "morning", "08:00", null, "2026-05-01");

        var titles = tripService.getTripForOwner(tripId, OWNER).orElseThrow()
            .getItems().stream().map(TripItem::getTitle).toList();
        assertEquals(java.util.List.of("morning", "evening", "untimed first", "untimed second"), titles);
    }

    @Test
    void blankDescriptionIsStoredAsNull() {
        assertNull(add(OWNER, "a", null, "   ", null).getDescription());
    }

    @Test
    void acceptsMaximumLengths() {
        add(OWNER, "t".repeat(255), "08:00:30", "d".repeat(2000), "2026-05-03");
    }

    @Test
    void rejectsInvalidInput() {
        assertThrows(InvalidInputException.class, () -> add(OWNER, " ", null, null, null));
        assertThrows(InvalidInputException.class, () -> add(OWNER, "t".repeat(256), null, null, null));
        assertThrows(InvalidInputException.class, () -> add(OWNER, "a", null, "d".repeat(2001), null));
        assertThrows(InvalidInputException.class, () -> add(OWNER, "a", "25:00", null, null));
        assertThrows(InvalidInputException.class, () -> add(OWNER, "a", null, null, "2026-05-04"));
        assertThrows(InvalidInputException.class, () -> add("someone-else", "a", null, null, null));
    }
}
