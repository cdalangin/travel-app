package com.travel.controller;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.UUID;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;

import com.travel.exception.InvalidInputException;
import com.travel.places.City;
import com.travel.places.CitySearch;
import com.travel.search.FlightOffer;
import com.travel.search.FlightSearch;
import com.travel.search.HotelOffer;
import com.travel.search.HotelSearch;
import com.travel.service.TripService;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class SearchController {
    private final CitySearch citySearch;
    private final FlightSearch flightSearch;
    private final HotelSearch hotelSearch;
    private final TripService tripService;

    @QueryMapping
    public List<City> citySearch(@Argument String query) {
        return citySearch.search(query);
    }

    @QueryMapping
    public List<FlightOffer> flightSearch(@Argument String origin, @Argument String destination,
            @Argument String date, @Argument int travelers) {
        try {
            return flightSearch.search(origin, destination, LocalDate.parse(date), travelers);
        } catch (DateTimeParseException e) {
            throw new InvalidInputException("date must be a date in yyyy-MM-dd format");
        }
    }

    @QueryMapping
    public List<HotelOffer> hotelSearch(@Argument UUID tripId, @Argument UUID destinationId,
            @Argument int guests, @AuthenticationPrincipal Jwt jwt) {
        var destination = tripService.getDestination(jwt.getSubject(), tripId, destinationId);
        return hotelSearch.search(destination.getCity(), destination.getCountryCode(),
            destination.getArrivalDate(), destination.getDepartureDate(), guests);
    }
}
