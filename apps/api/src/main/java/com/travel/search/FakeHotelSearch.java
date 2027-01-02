package com.travel.search;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import com.travel.exception.InvalidInputException;

@Component
@ConditionalOnProperty(name = "travel.search.hotels", havingValue = "fake", matchIfMissing = true)
public class FakeHotelSearch implements HotelSearch {
    private static final int GUESTS_PER_ROOM = 2;

    private final List<Hotel> hotels = TestData.load("hotels.json", Hotel.class);

    @Override
    public List<HotelOffer> search(String city, String countryCode, LocalDate checkIn, LocalDate checkOut,
            int guests) {
        if (guests < 1)
            throw new InvalidInputException("guests must be at least 1");
        if (!checkOut.isAfter(checkIn))
            throw new InvalidInputException("checkOut must be after checkIn");

        int rooms = Math.ceilDiv(guests, GUESTS_PER_ROOM);
        BigDecimal roomNights = BigDecimal.valueOf(ChronoUnit.DAYS.between(checkIn, checkOut) * rooms);

        return hotels.stream()
            .filter(h -> h.city().equalsIgnoreCase(city) && h.countryCode().equalsIgnoreCase(countryCode))
            .map(h -> new HotelOffer(h.name(), h.city(), h.countryCode(), h.stars(), h.rating(),
                h.latitude(), h.longitude(), checkIn, checkOut, rooms,
                h.pricePerNight().multiply(roomNights), h.currency(), h.checkInTime()))
            .sorted(Comparator.comparing(HotelOffer::totalPrice))
            .toList();
    }

    private record Hotel(String name, String city, String countryCode, int stars, double rating,
        BigDecimal pricePerNight, String currency, double latitude, double longitude,
        LocalTime checkInTime) {}
}
