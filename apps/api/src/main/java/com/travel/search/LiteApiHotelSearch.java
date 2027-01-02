package com.travel.search;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.travel.exception.InvalidInputException;

@Component
@ConditionalOnProperty(name = "travel.search.hotels", havingValue = "liteapi")
public class LiteApiHotelSearch implements HotelSearch {
    private static final LocalTime DEFAULT_CHECK_IN = LocalTime.of(15, 0);

    private final RestClient client;

    @Autowired
    public LiteApiHotelSearch(@Value("${travel.liteapi.key:}") String apiKey) {
        this(RestClient.builder(), apiKey);
    }

    LiteApiHotelSearch(RestClient.Builder builder, String apiKey) {
        this.client = builder
            .baseUrl("https://api.liteapi.travel/v3.0")
            .defaultHeader("X-API-Key", apiKey)
            .build();
    }

    @Override
    public List<HotelOffer> search(String city, String countryCode, LocalDate checkIn, LocalDate checkOut,
            int guests) {
        if (guests < 1)
            throw new InvalidInputException("guests must be at least 1");
        if (!checkOut.isAfter(checkIn))
            throw new InvalidInputException("checkOut must be after checkIn");

        int rooms = Math.ceilDiv(guests, 2);
        List<Map<String, Integer>> occupancies =
            new ArrayList<>(Collections.nCopies(guests / 2, Map.of("adults", 2)));
        if (guests % 2 == 1)
            occupancies.add(Map.of("adults", 1));

        Map<String, Object> body = Map.of(
            "cityName", city,
            "countryCode", countryCode.toUpperCase(Locale.ROOT),
            "checkin", checkIn.toString(),
            "checkout", checkOut.toString(),
            "currency", "USD",
            "guestNationality", "US",
            "occupancies", occupancies,
            "maxRatesPerHotel", 1);

        RatesResponse response = client.post()
            .uri("/hotels/rates")
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(RatesResponse.class);

        if (response == null || response.data() == null || response.hotels() == null)
            return List.of();
        Map<String, Hotel> hotels = response.hotels().stream()
            .collect(Collectors.toMap(Hotel::id, Function.identity(), (a, b) -> a));

        return response.data().stream()
            .map(rates -> toOffer(rates, hotels.get(rates.hotelId()), city, countryCode, checkIn, checkOut, rooms))
            .filter(Objects::nonNull)
            .sorted(Comparator.comparing(HotelOffer::totalPrice))
            .toList();
    }

    private static HotelOffer toOffer(HotelRates rates, Hotel hotel, String city, String countryCode,
            LocalDate checkIn, LocalDate checkOut, int rooms) {
        if (hotel == null || rates.roomTypes() == null)
            return null;

        return rates.roomTypes().stream()
            .map(RoomType::offerRetailRate)
            .filter(Objects::nonNull)
            .min(Comparator.comparing(Money::amount))
            .map(price -> new HotelOffer(hotel.name(), city, countryCode, (int) Math.round(hotel.stars()),
                hotel.rating(), hotel.latitude(), hotel.longitude(), checkIn, checkOut, rooms,
                price.amount(), price.currency(), DEFAULT_CHECK_IN))
            .orElse(null);
    }

    private record RatesResponse(List<HotelRates> data, List<Hotel> hotels) {}

    private record HotelRates(String hotelId, List<RoomType> roomTypes) {}

    private record RoomType(Money offerRetailRate) {}

    private record Money(BigDecimal amount, String currency) {}

    private record Hotel(String id, String name, double rating, double stars, double latitude, double longitude) {}
}
