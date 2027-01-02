package com.travel.search;

import java.time.LocalDate;
import java.util.List;

public interface FlightSearch {
    List<FlightOffer> search(String origin, String destination, LocalDate date, int travelers);
}
