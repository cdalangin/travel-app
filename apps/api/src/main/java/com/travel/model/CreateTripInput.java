package com.travel.model;

public record CreateTripInput(String title, TripType type,
    String startDate, String endDate, Double budget) {}
