package com.travel.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.travel.exception.InvalidInputException;
import com.travel.model.CategoryType;
import com.travel.model.CreateTripInput;
import com.travel.model.CreateTripItemInput;
import com.travel.model.DestinationInput;
import com.travel.model.Trip;
import com.travel.model.TripDestination;
import com.travel.model.TripItem;
import com.travel.model.UpdateTripItemInput;
import com.travel.places.City;
import com.travel.places.CitySearch;
import com.travel.repository.TripItemRepo;
import com.travel.repository.TripRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TripService {
    private static final int TITLE_MAX_LENGTH = 255;
    private static final int DESCRIPTION_MAX_LENGTH = 2000;
    private static final int MAX_DESTINATIONS = 10;
    private static final int SOURCE_KEY_MAX_LENGTH = 255;
    private static final int TRANSPORT_MARGIN_DAYS = 2;
    private static final int MAX_END_DAY_OFFSET = 3;
    private static final double MAX_COST = 9_999_999_999.0;

    private final TripRepo tripRepo;
    private final TripItemRepo tripItemRepo;
    private final CitySearch citySearch;

    /** Returns all trips for the given owner, with their trip items eagerly loaded. */
    @Transactional(readOnly = true)
    public List<Trip> getTripsWithItemsByOwnerId(String ownerId) {
        List<Trip> trips = tripRepo.findWithItemsByOwnerId(ownerId);
        trips.forEach(trip -> Hibernate.initialize(trip.getDestinations()));
        return trips;
    }

    @Transactional(readOnly = true)
    public Optional<Trip> getTripForOwner(UUID id, String ownerId) {
        Optional<Trip> found = tripRepo.findByIdAndOwnerId(id, ownerId);
        found.ifPresent(trip -> Hibernate.initialize(trip.getDestinations()));
        return found;
    }

    @Transactional(readOnly = true)
    public TripDestination getDestination(String ownerId, UUID tripId, UUID destinationId) {
        return requireOwnedTrip(tripId, ownerId).getDestinations().stream()
            .filter(destination -> destination.getId().equals(destinationId))
            .findFirst()
            .orElseThrow(() -> new InvalidInputException("Destination not found"));
    }

    @Transactional
    public Trip createTrip(String ownerId, CreateTripInput in) {
        TripDetails d = validate(in);
        Trip trip = new Trip(ownerId, d.title(), in.type(), d.startDate(), d.endDate(), d.budget());
        trip.replaceDestinations(toDestinations(trip, in.destinations(), d));
        return tripRepo.save(trip);
    }

    @Transactional
    public Trip updateTrip(String ownerId, UUID id, CreateTripInput in) {
        Trip trip = requireOwnedTrip(id, ownerId);
        TripDetails d = validate(in);

        boolean strandsItems = trip.getItems().stream()
            .anyMatch(item -> item.getDayDate() != null
                && !isAllowedDay(item.getDayDate(), item.getCategory(), d.startDate(), d.endDate()));
        if (strandsItems)
            throw new InvalidInputException("some itinerary items fall outside these dates");

        List<TripDestination> destinations = toDestinations(trip, in.destinations(), d);
        trip.update(d.title(), in.type(), d.startDate(), d.endDate(), d.budget());
        trip.replaceDestinations(destinations);
        tripRepo.flush();
        return trip;
    }

    @Transactional
    public void deleteTrip(String ownerId, UUID id) {
        tripRepo.delete(requireOwnedTrip(id, ownerId));
    }

    private List<TripDestination> toDestinations(Trip trip, List<DestinationInput> inputs, TripDetails details) {
        if (inputs == null || inputs.isEmpty())
            throw new InvalidInputException("at least one destination is required");
        if (inputs.size() > MAX_DESTINATIONS)
            throw new InvalidInputException("a trip can have at most " + MAX_DESTINATIONS + " destinations");

        Map<String, City> known = trip.getDestinations().stream().collect(Collectors.toMap(
            TripDestination::getPlaceId,
            d -> new City(d.getPlaceId(), d.getCity(), d.getCountry(), d.getCountryCode(),
                d.getLatitude(), d.getLongitude()),
            (first, second) -> first));

        List<TripDestination> destinations = new ArrayList<>();
        LocalDate previousDeparture = null;
        for (DestinationInput input : inputs) {
            LocalDate arrival = parseDate(input.arrivalDate(), "arrivalDate");
            LocalDate departure = parseDate(input.departureDate(), "departureDate");
            if (departure.isBefore(arrival))
                throw new InvalidInputException("departureDate must be on or after arrivalDate");
            if (arrival.isBefore(details.startDate()) || departure.isAfter(details.endDate()))
                throw new InvalidInputException("destination dates must be within the trip");
            if (previousDeparture != null && arrival.isBefore(previousDeparture))
                throw new InvalidInputException("destinations can't overlap and must be in date order");
            previousDeparture = departure;

            City city = known.containsKey(input.placeId()) ? known.get(input.placeId())
                : citySearch.lookup(input.placeId())
                    .orElseThrow(() -> new InvalidInputException("Unknown destination"));
            destinations.add(new TripDestination(trip, city.placeId(), city.city(), city.country(),
                city.countryCode(), city.latitude(), city.longitude(), arrival, departure, destinations.size()));
        }
        return destinations;
    }

    private Trip requireOwnedTrip(UUID id, String ownerId) {
        return tripRepo.findByIdAndOwnerId(id, ownerId)
            .orElseThrow(() -> new InvalidInputException("Trip not found"));
    }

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

    @Transactional
    public TripItem createTripItem(String ownerId, CreateTripItemInput in) {
        Trip trip = requireOwnedTrip(in.tripId(), ownerId);
        ItemDetails d = validateItem(trip, in.category(), in.title(), in.description(), in.startTime(),
            in.dayDate(), in.endTime(), in.endDate(), in.cost());
        String sourceKey = validateSourceKey(trip, in.sourceKey());
        rejectOverlap(trip, null, in.category(), d);

        return tripItemRepo.save(new TripItem(trip, d.title(), in.category(), d.startTime(),
            d.description(), d.dayDate(), nextPosition(trip, d.dayDate()), d.endTime(), d.endDate(),
            d.cost(), sourceKey));
    }

    @Transactional
    public TripItem updateTripItem(String ownerId, UUID id, UpdateTripItemInput in) {
        TripItem item = requireOwnedItem(id, ownerId);
        Trip trip = item.getTrip();
        ItemDetails d = validateItem(trip, in.category(), in.title(), in.description(), in.startTime(),
            in.dayDate(), in.endTime(), in.endDate(), in.cost());
        rejectOverlap(trip, item.getId(), in.category(), d);

        int position = Objects.equals(item.getDayDate(), d.dayDate())
            ? item.getPosition() : nextPosition(trip, d.dayDate());
        item.update(d.title(), in.category(), d.startTime(), d.description(), d.dayDate(), position,
            d.endTime(), d.endDate(), d.cost());
        return item;
    }

    @Transactional
    public void deleteTripItem(String ownerId, UUID id) {
        tripItemRepo.delete(requireOwnedItem(id, ownerId));
    }

    private TripItem requireOwnedItem(UUID id, String ownerId) {
        return tripItemRepo.findByIdAndTripOwnerId(id, ownerId)
            .orElseThrow(() -> new InvalidInputException("Trip item not found"));
    }

    private static ItemDetails validateItem(Trip trip, CategoryType category, String rawTitle,
            String rawDescription, String rawStartTime, String rawDayDate, String rawEndTime,
            String rawEndDate, Double rawCost) {
        String title = rawTitle.trim();
        if (title.isEmpty())
            throw new InvalidInputException("title is required");
        if (title.length() > TITLE_MAX_LENGTH)
            throw new InvalidInputException("title can't be longer than " + TITLE_MAX_LENGTH + " characters");

        String description = rawDescription == null || rawDescription.isBlank()
            ? null : rawDescription.trim();
        if (description != null && description.length() > DESCRIPTION_MAX_LENGTH)
            throw new InvalidInputException(
                "description can't be longer than " + DESCRIPTION_MAX_LENGTH + " characters");

        LocalTime startTime = parseTime(rawStartTime, "startTime");
        LocalDate dayDate = rawDayDate == null ? null : parseDate(rawDayDate, "dayDate");
        if (dayDate != null && !isAllowedDay(dayDate, category, trip.getStartDate(), trip.getEndDate()))
            throw new InvalidInputException("dayDate must be within the trip");

        LocalTime endTime = parseTime(rawEndTime, "endTime");
        LocalDate endDate = rawEndDate == null ? null : parseDate(rawEndDate, "endDate");
        if (endTime != null && startTime == null)
            throw new InvalidInputException("endTime needs a startTime");
        if (endDate != null && (endTime == null || dayDate == null))
            throw new InvalidInputException("endDate needs a dayDate and an endTime");
        if (endDate != null && (endDate.isBefore(dayDate) || endDate.isAfter(dayDate.plusDays(MAX_END_DAY_OFFSET))))
            throw new InvalidInputException(
                "endDate must be at most " + MAX_END_DAY_OFFSET + " days after dayDate");
        if (endDate != null && endDate.equals(dayDate))
            endDate = null;
        if (category != CategoryType.TRANSPORT && endTime != null && endDate == null && !endTime.isAfter(startTime))
            throw new InvalidInputException("endTime must be after startTime");

        if (rawCost != null && !(rawCost >= 0 && rawCost <= MAX_COST))
            throw new InvalidInputException("cost must be between 0 and 9999999999");
        BigDecimal cost = rawCost == null ? null : BigDecimal.valueOf(rawCost).setScale(2, RoundingMode.HALF_UP);

        return new ItemDetails(title, description, startTime, dayDate, endTime, endDate, cost);
    }

    private static boolean isAllowedDay(LocalDate day, CategoryType category, LocalDate start, LocalDate end) {
        int margin = category == CategoryType.TRANSPORT ? TRANSPORT_MARGIN_DAYS : 0;
        return !day.isBefore(start.minusDays(margin)) && !day.isAfter(end.plusDays(margin));
    }

    private static String validateSourceKey(Trip trip, String sourceKey) {
        if (sourceKey == null || sourceKey.isBlank())
            return null;
        if (sourceKey.length() > SOURCE_KEY_MAX_LENGTH)
            throw new InvalidInputException(
                "sourceKey can't be longer than " + SOURCE_KEY_MAX_LENGTH + " characters");
        if (trip.getItems().stream().anyMatch(item -> sourceKey.equals(item.getSourceKey())))
            throw new InvalidInputException("this result is already on the trip");
        return sourceKey;
    }

    private static void rejectOverlap(Trip trip, UUID itemId, CategoryType category, ItemDetails d) {
        if (category == CategoryType.LODGING || d.dayDate() == null || d.startTime() == null)
            return;
        Span candidate = Span.of(d.dayDate(), d.startTime(), d.endDate(), d.endTime());

        for (TripItem other : trip.getItems()) {
            if (other.getId().equals(itemId) || other.getCategory() == CategoryType.LODGING
                    || other.getDayDate() == null || other.getStartTime() == null)
                continue;
            Span existing = Span.of(other.getDayDate(), other.getStartTime(), other.getEndDate(), other.getEndTime());
            boolean clashes = other.getCategory() == CategoryType.TRANSPORT && existing.covers(candidate)
                || category == CategoryType.TRANSPORT && candidate.covers(existing);
            if (clashes)
                throw new InvalidInputException("this overlaps with " + other.getTitle());
        }
    }

    private record Span(LocalDateTime start, LocalDateTime end) {
        static Span of(LocalDate day, LocalTime startTime, LocalDate endDate, LocalTime endTime) {
            LocalDateTime start = day.atTime(startTime);
            LocalDateTime end = endTime == null ? start : (endDate == null ? day : endDate).atTime(endTime);
            return new Span(start, end);
        }

        boolean covers(Span other) {
            if (!end.isAfter(start))
                return false;
            boolean startsInside = !other.start.isBefore(start) && other.start.isBefore(end);
            boolean runsInto = other.start.isBefore(start) && other.end.isAfter(start);
            return startsInside || runsInto;
        }
    }

    private record ItemDetails(String title, String description, LocalTime startTime, LocalDate dayDate,
        LocalTime endTime, LocalDate endDate, BigDecimal cost) {}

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

    private static LocalTime parseTime(String value, String field) {
        if (value == null || value.isBlank())
            return null;
        try {
            return LocalTime.parse(value);
        } catch (DateTimeParseException e) {
            throw new InvalidInputException(field + " must be a time in HH:mm or HH:mm:ss format");
        }
    }
}

