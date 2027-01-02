package com.travel.places;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import com.travel.exception.InvalidInputException;

class GeoapifyCitySearchTest {

    @Test
    void readsAutocompleteResults() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(org.hamcrest.Matchers.startsWith("https://api.geoapify.com/v1/geocode/autocomplete")))
            .andExpect(queryParam("type", "city"))
            .andExpect(queryParam("apiKey", "key"))
            .andRespond(withSuccess("""
                {"results": [{"place_id": "abc", "city": "Tokyo", "country": "Japan",
                  "country_code": "jp", "lat": 35.6, "lon": 139.6, "extra": 1}]}
                """, MediaType.APPLICATION_JSON));

        var cities = new GeoapifyCitySearch(builder, "key").search("Tok");

        assertEquals(new City("abc", "Tokyo", "Japan", "jp", 35.6, 139.6), cities.get(0));
        server.verify();
    }

    @Test
    void readsPlaceDetails() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(org.hamcrest.Matchers.startsWith("https://api.geoapify.com/v2/place-details")))
            .andExpect(queryParam("id", "abc"))
            .andRespond(withSuccess("""
                {"features": [{"properties": {"name": "Kyoto", "country": "Japan",
                  "country_code": "jp", "lat": 35.0, "lon": 135.7}}]}
                """, MediaType.APPLICATION_JSON));

        var city = new GeoapifyCitySearch(builder, "key").lookup("abc");

        assertEquals(new City("abc", "Kyoto", "Japan", "jp", 35.0, 135.7), city.orElseThrow());
    }

    @Test
    void shortTextDoesNotCallAndMissingKeyIsReported() {
        var search = new GeoapifyCitySearch("");

        assertTrue(search.search("a").isEmpty());
        assertThrows(InvalidInputException.class, () -> search.search("Tokyo"));
    }
}
