package com.travel.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.travel.model.TripItem;

public interface TripItemRepo extends JpaRepository<TripItem, UUID> {
    Optional<TripItem> findByIdAndTripOwnerId(UUID id, String ownerId);   // item access check via its trip
    List<TripItem> findByTripIdAndDayDateIsNull(UUID tripId);             // ideas list
}