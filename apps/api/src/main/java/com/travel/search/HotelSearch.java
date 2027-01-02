package com.travel.search;

import java.time.LocalDate;
import java.util.List;

public interface HotelSearch {
    List<HotelOffer> search(String city, String countryCode, LocalDate checkIn, LocalDate checkOut, int guests);
}
