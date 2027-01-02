import { differenceInCalendarDays, parseISO } from "date-fns"

import type { CreateTripItemInput, FlightSearchQuery, HotelSearchQuery } from "../gql/graphql"
import { MAX_END_DAY_OFFSET } from "./tripItems"
import { formatPrice } from "./utils"

type Flight = FlightSearchQuery["flightSearch"][number]
type Hotel = HotelSearchQuery["hotelSearch"][number]

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

const costInUsd = (amount: number, currency: string) => (currency === "USD" ? amount : null)

const otherCurrency = (amount: number, currency: string) =>
  currency === "USD" ? "" : ` · ${formatPrice(amount, currency)}`

export const flightSourceKey = (flight: Flight) =>
  `flight:${flight.flightNumber}:${flight.departure.slice(0, 10)}:${flight.origin}:${flight.destination}`

export const hotelSourceKey = (hotel: Hotel, destination: { placeId: string; arrivalDate: string }) =>
  `hotel:${destination.arrivalDate}:${hotel.name}:${destination.placeId}`.slice(0, 255)

export const flightToItem = (flight: Flight, tripId: string, travelers: number): CreateTripItemInput => {
  const dayDate = flight.departure.slice(0, 10)
  const offset = differenceInCalendarDays(parseISO(flight.arrival.slice(0, 10)), parseISO(dayDate))
  const hasEnd = offset >= 0 && offset <= MAX_END_DAY_OFFSET
  const hours = `${Math.floor(flight.durationMinutes / 60)}h ${flight.durationMinutes % 60}m`
  const stops = flight.stops === 0 ? "nonstop" : plural(flight.stops, "stop")

  return {
    tripId,
    title: `${flight.airline} ${flight.flightNumber} · ${flight.origin} → ${flight.destination}`,
    category: "TRANSPORT",
    dayDate,
    startTime: flight.departure.slice(11, 16),
    endTime: hasEnd ? flight.arrival.slice(11, 16) : null,
    endDate: hasEnd && offset > 0 ? flight.arrival.slice(0, 10) : null,
    cost: costInUsd(flight.totalPrice, flight.currency),
    description: `${hours}, ${stops}, ${plural(travelers, "traveler")}${otherCurrency(flight.totalPrice, flight.currency)}`,
    sourceKey: flightSourceKey(flight),
  }
}

export const hotelToItem = (
  hotel: Hotel,
  tripId: string,
  destination: { placeId: string; arrivalDate: string; departureDate: string },
  guests: number,
): CreateTripItemInput => ({
  tripId,
  title: hotel.name,
  category: "LODGING",
  dayDate: destination.arrivalDate,
  startTime: hotel.checkInTime.slice(0, 5),
  cost: costInUsd(hotel.totalPrice, hotel.currency),
  description: `Check-out ${destination.departureDate}, ${hotel.stars}-star, rated ${hotel.rating}, ${plural(hotel.rooms, "room")}, ${plural(guests, "guest")}${otherCurrency(hotel.totalPrice, hotel.currency)}`,
  sourceKey: hotelSourceKey(hotel, destination),
})
