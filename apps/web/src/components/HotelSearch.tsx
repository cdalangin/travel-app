import { useState, type FormEvent } from "react"
import { useQuery } from "@apollo/client/react"

import { Button, Input, Label } from "@/components/ui"
import { graphql } from "../gql"
import { formatPrice } from "@/lib/utils"

const HOTEL_SEARCH = graphql(`
  query HotelSearch($tripId: ID!, $destinationId: ID!, $guests: Int!) {
    hotelSearch(tripId: $tripId, destinationId: $destinationId, guests: $guests) {
      name stars rating rooms totalPrice currency
    }
  }
`)

const HotelSearch = ({ tripId, destination }: HotelSearchProps) => {
  const [guests, setGuests] = useState("2")
  const [searched, setSearched] = useState<number | null>(null)
  const { data, loading, error } = useQuery(HOTEL_SEARCH, {
    variables: { tripId, destinationId: destination.id, guests: searched! },
    skip: searched === null,
  })
  const id = `guests-${destination.id}`

  const search = (e: FormEvent) => {
    e.preventDefault()
    setSearched(Number(guests))
  }

  return (
    <section aria-label={`Hotels in ${destination.city}`} className="flex flex-col gap-2">
      <h4>{destination.city}, {destination.arrivalDate} – {destination.departureDate}</h4>
      <form onSubmit={search} className="flex items-end gap-2">
        <div className="flex flex-col gap-1">
          <Label htmlFor={id}>Guests</Label>
          <Input id={id} type="number" min={1} required className="w-20" value={guests}
            onChange={(e) => setGuests(e.target.value)} />
        </div>
        <Button type="submit" variant="outline">Find hotels</Button>
      </form>
      {loading && <p>Searching...</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {data?.hotelSearch.length === 0 && <p>No hotels found. Test data only covers some cities.</p>}
      <ul>
        {data?.hotelSearch.map((hotel) => (
          <li key={hotel.name}>
            {hotel.name} · {hotel.stars}-star · rated {hotel.rating} · {hotel.rooms} {hotel.rooms === 1 ? "room" : "rooms"} · {formatPrice(hotel.totalPrice, hotel.currency)}
          </li>
        ))}
      </ul>
    </section>
  )
}

interface HotelSearchProps {
  tripId: string;
  destination: { id: string; city: string; arrivalDate: string; departureDate: string };
}

export default HotelSearch
