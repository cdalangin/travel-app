package com.travel.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;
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
class TripItemUpdateDeleteTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder;

    @Autowired
    TripService tripService;

    private static final String OWNER = "owner";

    private UUID tripId;
    private UUID first;
    private UUID second;

    @BeforeEach
    void createTripWithItems() {
        tripId = tripService.createTrip(OWNER,
            new CreateTripInput("Test", TripType.SOLO, "2026-05-01", "2026-05-03", null,
                TestCities.destinations("2026-05-01", "2026-05-03"))).getId();
        first = add("first", "2026-05-01");
        second = add("second", "2026-05-01");
        add("other day", "2026-05-02");
    }

    private UUID add(String title, String day) {
        return tripService.createTripItem(OWNER,
            new CreateTripItemInput(tripId, title, CategoryType.FOOD, "09:00", "notes", day,
                null, null, null, null)).getId();
    }

    private static UpdateTripItemInput input(String title, String day) {
        return new UpdateTripItemInput(title, CategoryType.ACTIVITY, null, "  ", day, null, null, null);
    }

    private List<TripItem> items() {
        return tripService.getTripForOwner(tripId, OWNER).orElseThrow().getItems();
    }

    private TripItem item(UUID id) {
        return items().stream().filter(i -> i.getId().equals(id)).findFirst().orElseThrow();
    }

    @Test
    void updateSavesEveryFieldAndKeepsPositionOnTheSameDay() {
        tripService.updateTripItem(OWNER, first, input(" renamed ", "2026-05-01"));

        TripItem saved = item(first);
        assertEquals("renamed", saved.getTitle());
        assertEquals(CategoryType.ACTIVITY, saved.getCategory());
        assertNull(saved.getStartTime());
        assertNull(saved.getDescription());
        assertEquals(0, saved.getPosition());
    }

    @Test
    void movingToAnotherDayAppendsToIt() {
        tripService.updateTripItem(OWNER, first, input("first", "2026-05-02"));
        assertEquals(LocalDate.parse("2026-05-02"), item(first).getDayDate());
        assertEquals(1, item(first).getPosition());

        tripService.updateTripItem(OWNER, second, input("second", null));
        assertNull(item(second).getDayDate());
        assertEquals(0, item(second).getPosition());
    }

    @Test
    void deleteRemovesOnlyThatItem() {
        tripService.deleteTripItem(OWNER, first);

        assertEquals(2, items().size());
        assertEquals("second", item(second).getTitle());
    }

    @Test
    void rejectsInvalidInputAndOtherOwners() {
        assertThrows(InvalidInputException.class,
            () -> tripService.updateTripItem(OWNER, first, input(" ", "2026-05-01")));
        assertThrows(InvalidInputException.class,
            () -> tripService.updateTripItem(OWNER, first, input("a", "2026-05-04")));
        assertThrows(InvalidInputException.class,
            () -> tripService.updateTripItem("someone-else", first, input("a", "2026-05-01")));
        assertThrows(InvalidInputException.class,
            () -> tripService.deleteTripItem("someone-else", first));
        assertEquals("first", item(first).getTitle());
        assertEquals(3, items().size());
    }
}
