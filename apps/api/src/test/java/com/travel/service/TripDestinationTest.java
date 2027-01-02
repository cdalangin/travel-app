package com.travel.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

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
import com.travel.model.CreateTripInput;
import com.travel.model.DestinationInput;
import com.travel.model.Trip;
import com.travel.model.TripDestination;
import com.travel.model.TripType;

@SpringBootTest(properties =
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://example.com/test-issuer")
@Testcontainers
@Import(TestCities.class)
class TripDestinationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @MockitoBean
    JwtDecoder jwtDecoder;

    @Autowired
    TripService tripService;

    private static final String OWNER = "destination-owner";

    private static DestinationInput stay(String placeId, String arrival, String departure) {
        return new DestinationInput(placeId, arrival, departure);
    }

    private static CreateTripInput input(DestinationInput... destinations) {
        return new CreateTripInput("Japan", TripType.SOLO, "2026-05-01", "2026-05-08", null,
            Arrays.asList(destinations));
    }

    private List<String> cities(UUID tripId) {
        return tripService.getTripForOwner(tripId, OWNER).orElseThrow()
            .getDestinations().stream().map(TripDestination::getCity).toList();
    }

    @Test
    void savesCitiesInOrderAndAllowsGapsAndSharedDays() {
        Trip trip = tripService.createTrip(OWNER, input(
            stay("tokyo", "2026-05-01", "2026-05-03"),
            stay("kyoto", "2026-05-03", "2026-05-05"),
            stay("tokyo", "2026-05-07", "2026-05-08")));

        assertEquals(List.of("Tokyo", "Kyoto", "Tokyo"), cities(trip.getId()));
    }

    @Test
    void updateReplacesTheCities() {
        UUID id = tripService.createTrip(OWNER, input(stay("tokyo", "2026-05-01", "2026-05-08"))).getId();

        tripService.updateTrip(OWNER, id, input(stay("kyoto", "2026-05-02", "2026-05-04")));

        assertEquals(List.of("Kyoto"), cities(id));
    }

    @Test
    void listsEveryTripWithItsOwnCities() {
        tripService.createTrip("two-trips", input(stay("tokyo", "2026-05-01", "2026-05-08")));
        tripService.createTrip("two-trips", input(stay("kyoto", "2026-05-01", "2026-05-08")));

        assertEquals(2, tripService.getTripsWithItemsByOwnerId("two-trips").stream()
            .mapToInt(trip -> trip.getDestinations().size()).sum());
    }

    @Test
    void rejectsMissingOverlappingOutOfRangeAndUnknownCities() {
        assertThrows(InvalidInputException.class, () -> tripService.createTrip(OWNER, input()));
        assertThrows(InvalidInputException.class, () -> tripService.createTrip(OWNER, input(
            stay("tokyo", "2026-05-01", "2026-05-04"), stay("kyoto", "2026-05-03", "2026-05-05"))));
        assertThrows(InvalidInputException.class, () -> tripService.createTrip(OWNER,
            input(stay("tokyo", "2026-05-01", "2026-05-09"))));
        assertThrows(InvalidInputException.class, () -> tripService.createTrip(OWNER,
            input(stay("tokyo", "2026-05-04", "2026-05-02"))));
        assertThrows(InvalidInputException.class, () -> tripService.createTrip(OWNER,
            input(stay("nowhere", "2026-05-01", "2026-05-02"))));
    }

    @Test
    void onlyTheOwnerCanReachADestination() {
        Trip trip = tripService.createTrip(OWNER, input(stay("tokyo", "2026-05-01", "2026-05-08")));
        UUID destinationId = trip.getDestinations().get(0).getId();

        assertEquals("Tokyo", tripService.getDestination(OWNER, trip.getId(), destinationId).getCity());
        assertThrows(InvalidInputException.class,
            () -> tripService.getDestination("someone-else", trip.getId(), destinationId));
    }
}
