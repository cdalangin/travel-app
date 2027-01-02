package com.travel.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import lombok.Getter;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;

@Entity
@Table(name = "trip_items")
@Getter
@NoArgsConstructor
public class TripItem {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    private String title;

    @Enumerated(EnumType.STRING)
    private CategoryType category;

    private LocalTime startTime;

    private String description;

    private LocalDate dayDate;

    private int position;

    private LocalTime endTime;

    private LocalDate endDate;

    private BigDecimal cost;

    private String sourceKey;

    @CreationTimestamp
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    private OffsetDateTime updatedAt;

    public TripItem(Trip trip, String title, CategoryType category, LocalTime startTime,
            String description, LocalDate dayDate, int position, LocalTime endTime, LocalDate endDate,
            BigDecimal cost, String sourceKey) {
        this.trip = trip;
        this.title = title;
        this.category = category;
        this.startTime = startTime;
        this.description = description;
        this.dayDate = dayDate;
        this.position = position;
        this.endTime = endTime;
        this.endDate = endDate;
        this.cost = cost;
        this.sourceKey = sourceKey;
    }

    public void update(String title, CategoryType category, LocalTime startTime,
            String description, LocalDate dayDate, int position, LocalTime endTime, LocalDate endDate,
            BigDecimal cost) {
        this.title = title;
        this.category = category;
        this.startTime = startTime;
        this.description = description;
        this.dayDate = dayDate;
        this.position = position;
        this.endTime = endTime;
        this.endDate = endDate;
        this.cost = cost;
    }
}
