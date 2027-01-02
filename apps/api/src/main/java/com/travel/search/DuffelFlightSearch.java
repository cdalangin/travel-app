package com.travel.search;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.travel.exception.InvalidInputException;

@Component
@ConditionalOnProperty(name = "travel.search.flights", havingValue = "duffel")
public class DuffelFlightSearch implements FlightSearch {
    private final RestClient client;

    @Autowired
    public DuffelFlightSearch(@Value("${travel.duffel.token:}") String token) {
        this(RestClient.builder(), token);
    }

    DuffelFlightSearch(RestClient.Builder builder, String token) {
        this.client = builder
            .baseUrl("https://api.duffel.com")
            .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token)
            .defaultHeader("Duffel-Version", "v2")
            .build();
    }

    @Override
    public List<FlightOffer> search(String origin, String destination, LocalDate date, int travelers) {
        if (travelers < 1)
            throw new InvalidInputException("travelers must be at least 1");

        Map<String, Object> body = Map.of("data", Map.of(
            "slices", List.of(Map.of("origin", origin, "destination", destination,
                "departure_date", date.toString())),
            "passengers", Collections.nCopies(travelers, Map.of("type", "adult"))));

        OfferResponse response = client.post()
            .uri("/air/offer_requests?return_offers=true")
            .contentType(MediaType.APPLICATION_JSON)
            .accept(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(OfferResponse.class);

        if (response == null || response.data() == null || response.data().offers() == null)
            return List.of();
        return response.data().offers().stream()
            .map(DuffelFlightSearch::toOffer)
            .sorted(Comparator.comparing(FlightOffer::totalPrice))
            .toList();
    }

    private static FlightOffer toOffer(Offer offer) {
        Slice slice = offer.slices().get(0);
        Segment first = slice.segments().get(0);
        Segment last = slice.segments().get(slice.segments().size() - 1);

        return new FlightOffer(offer.owner().name(),
            first.marketingCarrier().iataCode() + first.flightNumber(),
            first.origin().iataCode(), last.destination().iataCode(),
            first.departingAt(), last.arrivingAt(),
            (int) Duration.parse(slice.duration()).toMinutes(), slice.segments().size() - 1,
            new BigDecimal(offer.totalAmount()), offer.totalCurrency());
    }

    private record OfferResponse(Data data) {}

    private record Data(List<Offer> offers) {}

    private record Offer(@JsonProperty("total_amount") String totalAmount,
        @JsonProperty("total_currency") String totalCurrency, Carrier owner, List<Slice> slices) {}

    private record Slice(String duration, List<Segment> segments) {}

    private record Segment(@JsonProperty("departing_at") LocalDateTime departingAt,
        @JsonProperty("arriving_at") LocalDateTime arrivingAt,
        @JsonProperty("marketing_carrier") Carrier marketingCarrier,
        @JsonProperty("marketing_carrier_flight_number") String flightNumber,
        Airport origin, Airport destination) {}

    private record Carrier(String name, @JsonProperty("iata_code") String iataCode) {}

    private record Airport(@JsonProperty("iata_code") String iataCode) {}
}
