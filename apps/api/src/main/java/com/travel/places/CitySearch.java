package com.travel.places;

import java.util.List;
import java.util.Optional;

public interface CitySearch {
    List<City> search(String text);

    Optional<City> lookup(String placeId);
}
