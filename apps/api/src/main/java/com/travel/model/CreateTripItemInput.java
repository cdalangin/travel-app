package com.travel.model;

import java.util.UUID;

public record CreateTripItemInput(UUID tripId, String title, CategoryType category,
    String startTime, String description, String dayDate,
    String endTime, String endDate, Double cost, String sourceKey) {}
