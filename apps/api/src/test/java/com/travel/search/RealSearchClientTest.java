package com.travel.search;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class RealSearchClientTest {

    private static final LocalDate DAY = LocalDate.parse("2026-05-01");

    @Test
    void duffelSendsAnOfferRequestAndReadsOffers() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.duffel.com/air/offer_requests?return_offers=true"))
            .andExpect(header("Duffel-Version", "v2"))
            .andExpect(header("Authorization", "Bearer token"))
            .andExpect(jsonPath("$.data.slices[0].departure_date").value("2026-05-01"))
            .andExpect(jsonPath("$.data.passengers.length()").value(2))
            .andRespond(withSuccess("""
                {"data": {"offers": [{"total_amount": "45.00", "total_currency": "USD",
                  "owner": {"name": "Test Air", "iata_code": "ZZ"},
                  "slices": [{"duration": "PT02H26M", "segments": [{
                    "departing_at": "2026-05-01T08:00:00", "arriving_at": "2026-05-01T10:26:00",
                    "marketing_carrier": {"name": "Test Air", "iata_code": "ZZ"},
                    "marketing_carrier_flight_number": "12",
                    "origin": {"iata_code": "JFK"}, "destination": {"iata_code": "BOS"}}]}]}]}}
                """, MediaType.APPLICATION_JSON));

        FlightOffer offer = new DuffelFlightSearch(builder, "token").search("JFK", "BOS", DAY, 2).get(0);

        assertEquals("ZZ12", offer.flightNumber());
        assertEquals(146, offer.durationMinutes());
        assertEquals(new BigDecimal("45.00"), offer.totalPrice());
        server.verify();
    }

    @Test
    void liteApiSearchesByCityAndReadsRates() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.liteapi.travel/v3.0/hotels/rates"))
            .andExpect(header("X-API-Key", "key"))
            .andExpect(jsonPath("$.cityName").value("Tokyo"))
            .andExpect(jsonPath("$.countryCode").value("JP"))
            .andExpect(jsonPath("$.occupancies.length()").value(2))
            .andRespond(withSuccess("""
                {"data": [{"hotelId": "lp1", "roomTypes": [{"offerRetailRate": {"amount": 300.5, "currency": "USD"}}]}],
                 "hotels": [{"id": "lp1", "name": "Test Hotel", "rating": 8.2, "stars": 4,
                   "latitude": 35.6, "longitude": 139.6}]}
                """, MediaType.APPLICATION_JSON));

        HotelOffer offer = new LiteApiHotelSearch(builder, "key")
            .search("Tokyo", "jp", DAY, DAY.plusDays(2), 3).get(0);

        assertEquals("Test Hotel", offer.name());
        assertEquals(new BigDecimal("300.5"), offer.totalPrice());
        server.verify();
    }
}
