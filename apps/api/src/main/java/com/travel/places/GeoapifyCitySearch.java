package com.travel.places;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.travel.exception.InvalidInputException;

@Component
public class GeoapifyCitySearch implements CitySearch {
    private static final int MIN_QUERY_LENGTH = 2;
    private static final Logger log = LoggerFactory.getLogger(GeoapifyCitySearch.class);

    private final RestClient client;
    private final String apiKey;

    @Autowired
    public GeoapifyCitySearch(@Value("${travel.geoapify.api-key:}") String apiKey) {
        this(RestClient.builder(), apiKey);
    }

    GeoapifyCitySearch(RestClient.Builder builder, String apiKey) {
        this.client = builder.baseUrl("https://api.geoapify.com").build();
        this.apiKey = apiKey;
    }

    @Override
    public List<City> search(String text) {
        if (text == null || text.strip().length() < MIN_QUERY_LENGTH)
            return List.of();

        AutocompleteResponse response = call(() -> client.get()
            .uri("/v1/geocode/autocomplete?text={text}&type=city&lang=en&limit=8&format=json&apiKey={key}",
                text.strip(), requireKey())
            .retrieve()
            .body(AutocompleteResponse.class));

        if (response == null || response.results() == null)
            return List.of();
        return response.results().stream()
            .map(Place::toCity)
            .filter(Objects::nonNull)
            .toList();
    }

    @Override
    public Optional<City> lookup(String placeId) {
        DetailsResponse response = call(() -> client.get()
            .uri("/v2/place-details?id={id}&lang=en&apiKey={key}", placeId, requireKey())
            .retrieve()
            .body(DetailsResponse.class));

        if (response == null || response.features() == null)
            return Optional.empty();
        return response.features().stream()
            .map(Feature::properties)
            .filter(Objects::nonNull)
            .map(place -> place.withPlaceId(placeId).toCity())
            .filter(Objects::nonNull)
            .findFirst();
    }

    private String requireKey() {
        if (apiKey.isBlank())
            throw new InvalidInputException("City search isn't configured: set GEOAPIFY_API_KEY");
        return apiKey;
    }

    private <T> T call(java.util.function.Supplier<T> request) {
        try {
            return request.get();
        } catch (RestClientException e) {
            log.warn("Geoapify request failed: {}", String.valueOf(e.getMessage()).replace(apiKey, "***"));
            throw new InvalidInputException("City search is unavailable, try again later");
        }
    }

    private record AutocompleteResponse(List<Place> results) {}

    private record DetailsResponse(List<Feature> features) {}

    private record Feature(Place properties) {}

    private record Place(@JsonProperty("place_id") String placeId, String city, String name, String country,
            @JsonProperty("country_code") String countryCode, Double lat, Double lon) {

        Place withPlaceId(String id) {
            return new Place(id, city, name, country, countryCode, lat, lon);
        }

        City toCity() {
            String cityName = city != null ? city : name;
            if (placeId == null || cityName == null || country == null || countryCode == null
                    || lat == null || lon == null)
                return null;
            return new City(placeId, cityName, country, countryCode, lat, lon);
        }
    }
}
