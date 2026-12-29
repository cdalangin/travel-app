package com.travel.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.travel.exception.InvalidInputException;
import com.travel.model.CreateTripInput;
import com.travel.model.CreateTripItemInput;
import com.travel.model.Trip;
import com.travel.model.TripItem;
import com.travel.repository.TripItemRepo;
import com.travel.repository.TripRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TripService {
    private static final int TITLE_MAX_LENGTH = 255;
    private static final int DESCRIPTION_MAX_LENGTH = 2000;

    private final TripRepo tripRepo;
    private final TripItemRepo tripItemRepo;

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
        TripDetails d = validate(in);
        return tripRepo.save(new Trip(ownerId, d.title(), in.type(), d.startDate(), d.endDate(), d.budget()));
    }

    /** Replaces the details of a trip the caller owns. Its items must still fit in the new dates. */
    @Transactional
    public Trip updateTrip(String ownerId, UUID id, CreateTripInput in) {
        Trip trip = requireOwnedTrip(id, ownerId);
        TripDetails d = validate(in);

        boolean strandsItems = trip.getItems().stream()
            .map(t -> t.getDayDate())
            .anyMatch(day -> day != null && (day.isBefore(d.startDate()) || day.isAfter(d.endDate())));
        if (strandsItems)
            throw new InvalidInputException("some itinerary items fall outside these dates");

        trip.update(d.title(), in.type(), d.startDate(), d.endDate(), d.budget());
        return trip;
    }

    /** Deletes a trip the caller owns, along with its items. */
    @Transactional
    public void deleteTrip(String ownerId, UUID id) {
        tripRepo.delete(requireOwnedTrip(id, ownerId));
    }

    private Trip requireOwnedTrip(UUID id, String ownerId) {
        return tripRepo.findByIdAndOwnerId(id, ownerId)
            .orElseThrow(() -> new InvalidInputException("Trip not found"));
    }

    /** The checks shared by creating and updating a trip. */
    private static TripDetails validate(CreateTripInput in) {
        LocalDate start = parseDate(in.startDate(), "startDate");
        LocalDate end = parseDate(in.endDate(), "endDate");
        String title = in.title().trim();
        if (title.isEmpty())
            throw new InvalidInputException("title is required");
        if (title.length() > TITLE_MAX_LENGTH)
            throw new InvalidInputException("title can't be longer than " + TITLE_MAX_LENGTH + " characters");
        if (end.isBefore(start))
            throw new InvalidInputException("endDate must be on or after startDate");
        if (in.budget() != null && in.budget() < 0)
            throw new InvalidInputException("budget must be >= 0");

        BigDecimal budget = in.budget() == null ? null : BigDecimal.valueOf(in.budget());
        return new TripDetails(title, start, end, budget);
    }

    private record TripDetails(String title, LocalDate startDate, LocalDate endDate, BigDecimal budget) {}

    /** Adds an item to the end of its day (or of the unscheduled list) on a trip the caller owns. */
    @Transactional
    public TripItem createTripItem(String ownerId, CreateTripItemInput in) {
        Trip trip = requireOwnedTrip(in.tripId(), ownerId);

        String title = in.title().trim();
        if (title.isEmpty())
            throw new InvalidInputException("title is required");
        if (title.length() > TITLE_MAX_LENGTH)
            throw new InvalidInputException("title can't be longer than " + TITLE_MAX_LENGTH + " characters");

        String description = in.description() == null || in.description().isBlank()
            ? null : in.description().trim();
        if (description != null && description.length() > DESCRIPTION_MAX_LENGTH)
            throw new InvalidInputException(
                "description can't be longer than " + DESCRIPTION_MAX_LENGTH + " characters");

        LocalTime startTime = parseTime(in.startTime());
        LocalDate dayDate = in.dayDate() == null ? null : parseDate(in.dayDate(), "dayDate");
        if (dayDate != null && (dayDate.isBefore(trip.getStartDate()) || dayDate.isAfter(trip.getEndDate())))
            throw new InvalidInputException("dayDate must be within the trip");

        return tripItemRepo.save(new TripItem(trip, title, in.category(), startTime,
            description, dayDate, nextPosition(trip, dayDate)));
    }

    /** One past the highest position among the items on the same day; a null day means unscheduled. */
    private int nextPosition(Trip trip, LocalDate dayDate) {
        return trip.getItems().stream()
            .filter(item -> Objects.equals(item.getDayDate(), dayDate))
            .mapToInt(item -> item.getPosition())
            .max()
            .orElse(-1) + 1;
    }

    private static LocalDate parseDate(String value, String field) {
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException e) {
            throw new InvalidInputException(field + " must be a date in yyyy-MM-dd format");
        }
    }

    private static LocalTime parseTime(String value) {
        if (value == null || value.isBlank())
            return null;
        try {
            return LocalTime.parse(value);
        } catch (DateTimeParseException e) {
            throw new InvalidInputException("startTime must be a time in HH:mm or HH:mm:ss format");
        }
    }
}

