package com.travel.search;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FlightOffer(String airline, String flightNumber, String origin, String destination,
    LocalDateTime departure, LocalDateTime arrival, int durationMinutes, int stops,
    BigDecimal totalPrice, String currency) {}
