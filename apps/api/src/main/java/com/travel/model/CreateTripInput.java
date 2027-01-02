package com.travel.model;

import java.util.List;

public record CreateTripInput(String title, TripType type,
    String startDate, String endDate, Double budget, List<DestinationInput> destinations) {}
