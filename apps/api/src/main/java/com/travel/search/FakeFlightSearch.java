package com.travel.search;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import com.travel.exception.InvalidInputException;

@Component
@ConditionalOnProperty(name = "travel.search.flights", havingValue = "fake", matchIfMissing = true)
public class FakeFlightSearch implements FlightSearch {
    private final List<Flight> flights = TestData.load("flights.json", Flight.class);

    @Override
    public List<FlightOffer> search(String origin, String destination, LocalDate date, int travelers) {
        if (travelers < 1)
            throw new InvalidInputException("travelers must be at least 1");

        return flights.stream()
            .filter(f -> f.origin().equalsIgnoreCase(origin) && f.destination().equalsIgnoreCase(destination))
            .map(f -> new FlightOffer(f.airline(), f.flightNumber(), f.origin(), f.destination(),
                date.atTime(f.departureTime()), date.plusDays(f.arrivalDayOffset()).atTime(f.arrivalTime()),
                f.durationMinutes(), f.stops(),
                f.pricePerTraveler().multiply(BigDecimal.valueOf(travelers)), f.currency()))
            .sorted(Comparator.comparing(FlightOffer::totalPrice))
            .toList();
    }

    private record Flight(String origin, String destination, String airline, String flightNumber,
        LocalTime departureTime, LocalTime arrivalTime, int arrivalDayOffset, int durationMinutes,
        int stops, BigDecimal pricePerTraveler, String currency) {}
}
