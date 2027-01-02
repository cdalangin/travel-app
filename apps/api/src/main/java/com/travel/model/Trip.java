package com.travel.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import lombok.Getter;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;

@Entity
@Table(name = "trips")
@Getter
@NoArgsConstructor
public class Trip {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String ownerId;

    private String title;

    @Enumerated(EnumType.STRING)
    private TripType type;

    private LocalDate startDate;

    private LocalDate endDate;

    private BigDecimal budget;

    @CreationTimestamp
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    private OffsetDateTime updatedAt;

    @OneToMany(mappedBy = "trip", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("dayDate, startTime, position")
    private List<TripItem> items = new ArrayList<>();

    @OneToMany(mappedBy = "trip", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    @BatchSize(size = 50)
    private List<TripDestination> destinations = new ArrayList<>();

    public Trip(String ownerId, String title, TripType type,
            LocalDate startDate, LocalDate endDate, BigDecimal budget) {
        this.ownerId = ownerId; 
        this.title = title; 
        this.type = type;
        this.startDate = startDate; 
        this.endDate = endDate; 
        this.budget = budget;
    }

    public void replaceDestinations(List<TripDestination> replacements) {
        destinations.clear();
        destinations.addAll(replacements);
    }

    public void update(String title, TripType type,
            LocalDate startDate, LocalDate endDate, BigDecimal budget) {
        this.title = title;
        this.type = type;
        this.startDate = startDate;
        this.endDate = endDate;
        this.budget = budget;
    }
}
