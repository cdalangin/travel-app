package com.travel.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;

import com.travel.model.CreateTripInput;
import com.travel.model.CreateTripItemInput;
import com.travel.model.Trip;
import com.travel.model.TripItem;
import com.travel.model.UpdateTripItemInput;
import com.travel.service.TripService;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class TripController {
    private final TripService tripService;

    @QueryMapping
    public List<Trip> myTrips(@AuthenticationPrincipal Jwt jwt) {
        return tripService.getTripsWithItemsByOwnerId(jwt.getSubject());
    }

    @QueryMapping
    public Trip trip(@Argument UUID id, @AuthenticationPrincipal Jwt jwt) {
        return tripService.getTripForOwner(id, jwt.getSubject()).orElse(null);
    }

    @MutationMapping
    public Trip createTrip(@Argument CreateTripInput input, @AuthenticationPrincipal Jwt jwt) {
        return tripService.createTrip(jwt.getSubject(), input);
    }

    @MutationMapping
    public Trip updateTrip(@Argument UUID id, @Argument CreateTripInput input,
            @AuthenticationPrincipal Jwt jwt) {
        return tripService.updateTrip(jwt.getSubject(), id, input);
    }

    @MutationMapping
    public UUID deleteTrip(@Argument UUID id, @AuthenticationPrincipal Jwt jwt) {
        tripService.deleteTrip(jwt.getSubject(), id);
        return id;
    }

    @MutationMapping
    public TripItem createTripItem(@Argument CreateTripItemInput input, @AuthenticationPrincipal Jwt jwt) {
        return tripService.createTripItem(jwt.getSubject(), input);
    }

    @MutationMapping
    public TripItem updateTripItem(@Argument UUID id, @Argument UpdateTripItemInput input,
            @AuthenticationPrincipal Jwt jwt) {
        return tripService.updateTripItem(jwt.getSubject(), id, input);
    }

    @MutationMapping
    public UUID deleteTripItem(@Argument UUID id, @AuthenticationPrincipal Jwt jwt) {
        tripService.deleteTripItem(jwt.getSubject(), id);
        return id;
    }
}
