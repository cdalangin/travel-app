package com.travel;

import java.util.List;
import java.util.Optional;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

import com.travel.model.DestinationInput;
import com.travel.places.City;
import com.travel.places.CitySearch;

@TestConfiguration
public class TestCities {
    public static List<DestinationInput> destinations(String start, String end) {
        return List.of(new DestinationInput("tokyo", start, end));
    }

    @Bean
    @Primary
    CitySearch fakeCitySearch() {
        List<City> cities = List.of(
            new City("tokyo", "Tokyo", "Japan", "jp", 35.6762, 139.6503),
            new City("kyoto", "Kyoto", "Japan", "jp", 35.0116, 135.7681));
        return new CitySearch() {
            @Override
            public List<City> search(String text) {
                return cities;
            }

            @Override
            public Optional<City> lookup(String placeId) {
                return cities.stream().filter(city -> city.placeId().equals(placeId)).findFirst();
            }
        };
    }
}
