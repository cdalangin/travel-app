import type { FormEvent } from "react"
import { useQuery } from "@apollo/client/react"

import { Button, Input, Label } from "@/components/ui"
import { graphql } from "../gql"
import type { TripFieldsFragment } from "../gql/graphql"
import { hotelSourceKey, hotelToItem } from "../lib/searchItems"
import AddToTripButton from "./AddToTripButton"
import { formatPrice } from "@/lib/utils"
import ErrorAlert from "./ErrorAlert"

const HOTEL_SEARCH = graphql(`
  query HotelSearch($tripId: ID!, $destinationId: ID!, $guests: Int!) {
    hotelSearch(tripId: $tripId, destinationId: $destinationId, guests: $guests) {
      name stars rating rooms totalPrice currency checkInTime
    }
  }
`)

const HotelSearch = ({ trip, destination, state, onChange }: HotelSearchProps) => {
  const { guests, searched } = state
  const { data, loading, error, refetch } = useQuery(HOTEL_SEARCH, {
    variables: { tripId: trip.id, destinationId: destination.id, guests: searched! },
    skip: searched === null,
  })
  const id = `guests-${destination.id}`

  const search = (e: FormEvent) => {
    e.preventDefault()
    if (error) void refetch().catch(() => {})
    onChange({ guests, searched: Number(guests) })
  }

  return (
    <section aria-label={`Hotels in ${destination.city}`} className="flex flex-col gap-2">
      <h4>{destination.city}, {destination.arrivalDate} – {destination.departureDate}</h4>
      <form onSubmit={search} className="flex items-end gap-2">
        <div className="flex flex-col gap-1">
          <Label htmlFor={id}>Guests</Label>
          <Input id={id} type="number" min={1} required className="w-20" value={guests}
            onChange={(e) => onChange({ searched, guests: e.target.value })} />
        </div>
        <Button type="submit" variant="outline">Find hotels</Button>
      </form>
      {loading && <p>Searching...</p>}
      {error && <ErrorAlert message={error.message} />}
      {data?.hotelSearch.length === 0 && <p>No hotels found. Test data only covers some cities.</p>}
      <ul>
        {data?.hotelSearch.map((hotel) => (
          <li key={hotel.name} className="flex flex-col gap-1 py-1">
            <span>{hotel.name} · {hotel.stars}-star · rated {hotel.rating} · {hotel.rooms} {hotel.rooms === 1 ? "room" : "rooms"} · {formatPrice(hotel.totalPrice, hotel.currency)}</span>
            <AddToTripButton
              name={hotel.name}
              input={hotelToItem(hotel, trip.id, destination, searched!)}
              added={trip.items.some((item) => item.sourceKey === hotelSourceKey(hotel, destination))}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export interface HotelSearchState {
  guests: string;
  searched: number | null;
}

interface HotelSearchProps {
  trip: TripFieldsFragment;
  destination: TripFieldsFragment["destinations"][number];
  state: HotelSearchState;
  onChange: (state: HotelSearchState) => void;
}

export default HotelSearch
