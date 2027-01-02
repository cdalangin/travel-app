package com.travel.search;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.travel.exception.InvalidInputException;

class FakeSearchTest {

    private static final LocalDate DAY = LocalDate.parse("2026-05-01");

    private final FlightSearch flights = new FakeFlightSearch();
    private final HotelSearch hotels = new FakeHotelSearch();

    @Test
    void flightsAreDatedPricedPerTravelerAndCheapestFirst() {
        List<FlightOffer> one = flights.search("jfk", "hnd", DAY, 1);
        List<FlightOffer> two = flights.search("JFK", "HND", DAY, 2);

        assertEquals(3, one.size());
        assertEquals(DAY, one.get(0).departure().toLocalDate());
        assertTrue(one.get(0).arrival().isAfter(one.get(0).departure()));
        assertTrue(one.get(0).totalPrice().compareTo(one.get(2).totalPrice()) < 0);
        assertEquals(0, two.get(0).totalPrice().compareTo(one.get(0).totalPrice().multiply(BigDecimal.TWO)));
    }

    @Test
    void returnFlightsExist() {
        assertEquals(3, flights.search("HND", "JFK", DAY, 1).size());
    }

    @Test
    void hotelPriceCoversEveryNightAndRoom() {
        HotelOffer cheapest = hotels.search("tokyo", "jp", DAY, DAY.plusDays(3), 3).get(0);

        assertEquals(2, cheapest.rooms());
        assertEquals(0, cheapest.totalPrice().compareTo(BigDecimal.valueOf(65 * 3 * 2)));
    }

    @Test
    void unknownPlacesReturnNothing() {
        assertTrue(flights.search("JFK", "XXX", DAY, 1).isEmpty());
        assertTrue(hotels.search("Paris", "US", DAY, DAY.plusDays(1), 1).isEmpty());
    }

    @Test
    void rejectsInvalidInput() {
        assertThrows(InvalidInputException.class, () -> flights.search("JFK", "HND", DAY, 0));
        assertThrows(InvalidInputException.class, () -> hotels.search("Tokyo", "JP", DAY, DAY, 1));
        assertThrows(InvalidInputException.class, () -> hotels.search("Tokyo", "JP", DAY, DAY.plusDays(1), 0));
    }
}
