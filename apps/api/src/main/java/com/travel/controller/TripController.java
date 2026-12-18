package com.travel.controller;

import java.util.List;

import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;

import com.travel.model.Trip;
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
}
