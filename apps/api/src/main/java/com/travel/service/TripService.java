package com.travel.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.travel.model.Trip;
import com.travel.model.CreateTripInput;
import com.travel.repository.TripRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TripService {
    private final TripRepo tripRepo;

    /** Returns all trips for the given owner, with their trip items eagerly loaded. */
    @Transactional(readOnly = true)
    public List<Trip> getTripsWithItemsByOwnerId(String ownerId) {
        return tripRepo.findWithItemsByOwnerId(ownerId);
    }

    @Transactional(readOnly = true)
    public Optional<Trip> getTripForOwner(UUID id, String ownerId) {
        return tripRepo.findByIdAndOwnerId(id, ownerId);
    }

    @Transactional
    public Trip createTrip(String ownerId, CreateTripInput in) {
        LocalDate start = LocalDate.parse(in.startDate());
        LocalDate end = LocalDate.parse(in.endDate());
        if (in.title() == null || in.title().isBlank())
            throw new IllegalArgumentException("title is required");
        if (end.isBefore(start))
            throw new IllegalArgumentException("endDate must be on or after startDate");
        if (in.budget() != null && in.budget() < 0)
            throw new IllegalArgumentException("budget must be >= 0");

        BigDecimal budget = in.budget() == null ? null : BigDecimal.valueOf(in.budget());
        return tripRepo.save(new Trip(ownerId, in.title().trim(), in.type(), start, end, budget));
    }
}

