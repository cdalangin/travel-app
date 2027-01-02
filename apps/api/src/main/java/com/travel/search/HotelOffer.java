package com.travel.search;

import java.math.BigDecimal;
import java.time.LocalDate;

public record HotelOffer(String name, String city, String countryCode, int stars, double rating,
    double latitude, double longitude, LocalDate checkIn, LocalDate checkOut, int rooms,
    BigDecimal totalPrice, String currency) {}
