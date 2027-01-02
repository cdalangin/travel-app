package com.travel.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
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
import com.travel.model.TripItem;
import com.travel.model.TripType;
import com.travel.model.UpdateTripItemInput;

@SpringBootTest(properties =
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://example.com/test-issuer")
@Testcontainers
@Import(TestCities.class)
class TripItemTimingTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder;

    @Autowired
    TripService tripService;

    private static final String OWNER = "owner";

    private UUID tripId;

    @BeforeEach
    void createTrip() {
        tripId = tripService.createTrip(OWNER,
            new CreateTripInput("Test", TripType.SOLO, "2026-05-10", "2026-05-14", null,
                TestCities.destinations("2026-05-10", "2026-05-14"))).getId();
    }

    private TripItem add(CategoryType category, String day, String start, String end, String endDate) {
        return tripService.createTripItem(OWNER, new CreateTripItemInput(
            tripId, category + " " + start, category, start, null, day, end, endDate, null, null));
    }

    private TripItem overnightFlight() {
        return add(CategoryType.TRANSPORT, "2026-05-10", "21:30", "01:50", "2026-05-12");
    }

    @Test
    void storesEndTimeCostAndSourceKey() {
        TripItem item = tripService.createTripItem(OWNER, new CreateTripItemInput(tripId, "Tour",
            CategoryType.ACTIVITY, "09:00", null, "2026-05-10", "11:00", "2026-05-10", 85.5, "key"));

        assertEquals("11:00", item.getEndTime().toString());
        assertNull(item.getEndDate());
        assertEquals(new BigDecimal("85.50"), item.getCost());
        assertEquals("key", item.getSourceKey());
        assertThrows(InvalidInputException.class, () -> tripService.createTripItem(OWNER,
            new CreateTripItemInput(tripId, "Again", CategoryType.ACTIVITY, null, null, null,
                null, null, null, "key")));
    }

    @Test
    void transportCanBeTwoDaysOutsideTheTripButNothingElseCan() {
        add(CategoryType.TRANSPORT, "2026-05-08", "07:00", null, null);
        add(CategoryType.TRANSPORT, "2026-05-16", "07:00", null, null);

        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.TRANSPORT, "2026-05-07", "07:00", null, null));
        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.FOOD, "2026-05-09", "07:00", null, null));
        tripService.updateTrip(OWNER, tripId, new CreateTripInput("Test", TripType.SOLO,
            "2026-05-10", "2026-05-14", null, TestCities.destinations("2026-05-10", "2026-05-14")));
    }

    @Test
    void nothingStartsWhileAFlightIsOngoingExceptLodging() {
        overnightFlight();

        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.FOOD, "2026-05-11", "12:00", null, null));
        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.FOOD, "2026-05-10", "20:00", "22:00", null));
        add(CategoryType.LODGING, "2026-05-11", "15:00", null, null);
        add(CategoryType.FOOD, "2026-05-12", "01:50", null, null);
        add(CategoryType.FOOD, "2026-05-11", null, null, null);
        add(CategoryType.FOOD, "2026-05-10", "19:00", "21:30", null);
    }

    @Test
    void aFlightCannotBeAddedOverAnExistingPlan() {
        add(CategoryType.FOOD, "2026-05-11", "12:00", null, null);

        assertThrows(InvalidInputException.class, this::overnightFlight);
    }

    @Test
    void editingAFlightDoesNotClashWithItselfAndMovingIntoItFails() {
        UUID flight = overnightFlight().getId();
        UUID dinner = add(CategoryType.FOOD, "2026-05-13", "19:00", null, null).getId();

        tripService.updateTripItem(OWNER, flight, new UpdateTripItemInput("Flight", CategoryType.TRANSPORT,
            "21:00", null, "2026-05-10", "01:50", "2026-05-12", 500.0));
        assertThrows(InvalidInputException.class, () -> tripService.updateTripItem(OWNER, dinner,
            new UpdateTripItemInput("Dinner", CategoryType.FOOD, "19:00", null, "2026-05-11", null, null, null)));
    }

    @Test
    void rejectsInconsistentTimesAndCosts() {
        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.FOOD, "2026-05-10", null, "10:00", null));
        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.FOOD, "2026-05-10", "11:00", "10:00", null));
        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.TRANSPORT, "2026-05-10", "11:00", "10:00", "2026-05-09"));
        assertThrows(InvalidInputException.class,
            () -> add(CategoryType.TRANSPORT, null, "11:00", "12:00", LocalDate.now().toString()));
        assertThrows(InvalidInputException.class, () -> tripService.createTripItem(OWNER,
            new CreateTripItemInput(tripId, "a", CategoryType.FOOD, null, null, null, null, null, -1.0, null)));
        add(CategoryType.TRANSPORT, "2026-05-13", "07:15", "07:15", null);
    }
}
