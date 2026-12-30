package com.travel.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.travel.model.Trip;

public interface TripRepo extends JpaRepository<Trip, UUID> {
    List<Trip> findByOwnerId(String ownerId);

    @EntityGraph(attributePaths = "items") // So items would be included in same query
    List<Trip> findWithItemsByOwnerId(String ownerId);

    @EntityGraph(attributePaths = "items")
    Optional<Trip> findByIdAndOwnerId(UUID id, String ownerId);
}
