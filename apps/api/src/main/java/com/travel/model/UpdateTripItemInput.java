package com.travel.model;

public record UpdateTripItemInput(String title, CategoryType category,
    String startTime, String description, String dayDate,
    String endTime, String endDate, Double cost) {}
