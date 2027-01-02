package com.travel.model;

import java.time.LocalDate;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;

@Entity
@Table(name = "trip_destinations")
@Getter
@NoArgsConstructor
public class TripDestination {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    private String placeId;

    private String city;

    private String country;

    private String countryCode;

    private double latitude;

    private double longitude;

    private LocalDate arrivalDate;

    private LocalDate departureDate;

    private int position;

    public TripDestination(Trip trip, String placeId, String city, String country, String countryCode,
            double latitude, double longitude, LocalDate arrivalDate, LocalDate departureDate, int position) {
        this.trip = trip;
        this.placeId = placeId;
        this.city = city;
        this.country = country;
        this.countryCode = countryCode;
        this.latitude = latitude;
        this.longitude = longitude;
        this.arrivalDate = arrivalDate;
        this.departureDate = departureDate;
        this.position = position;
    }
}
