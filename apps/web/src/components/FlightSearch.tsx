import type { FormEvent } from "react"
import { useQuery } from "@apollo/client/react"

import { Button, Input, Label } from "@/components/ui"
import { graphql } from "../gql"
import type { TripFieldsFragment } from "../gql/graphql"
import { flightSourceKey, flightToItem } from "@/lib/searchItems"
import { shiftDay, TRANSPORT_MARGIN_DAYS } from "@/lib/tripItems"
import AddToTripButton from "./AddToTripButton"
import { formatPrice } from "@/lib/utils"
import ErrorAlert from "./ErrorAlert"

const FLIGHT_SEARCH = graphql(`
  query FlightSearch($origin: String!, $destination: String!, $date: String!, $travelers: Int!) {
    flightSearch(origin: $origin, destination: $destination, date: $date, travelers: $travelers) {
      airline flightNumber origin destination departure arrival durationMinutes stops totalPrice currency
    }
  }
`)

const formatTime = (value: string) => value.slice(0, 16).replace("T", " ")

const FlightSearch = ({ trip, state, onChange }: FlightSearchProps) => {
  const { form, searched } = state
  const { data, loading, error, refetch } = useQuery(FLIGHT_SEARCH, {
    variables: { ...searched!, travelers: Number(searched?.travelers) },
    skip: !searched,
  })

  const set = (changes: Partial<FlightForm>) => onChange({ searched, form: { ...form, ...changes } })

  const search = (e: FormEvent) => {
    e.preventDefault()
    if (error) void refetch().catch(() => {})
    onChange({ form, searched: form })
  }

  return (
    <section aria-label="Flights" className="flex flex-col gap-2">
      <form onSubmit={search} className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <Label htmlFor="flight-origin">From</Label>
          <Input id="flight-origin" required pattern="[A-Z]{3}" maxLength={3} placeholder="JFK" title="3-letter airport code"
            className="w-20" value={form.origin} onChange={(e) => set({ origin: e.target.value.toUpperCase() })} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="flight-destination">To</Label>
          <Input id="flight-destination" required pattern="[A-Z]{3}" maxLength={3} placeholder="HND" title="3-letter airport code"
            className="w-20" value={form.destination} onChange={(e) => set({ destination: e.target.value.toUpperCase() })} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="flight-date">Date</Label>
          <Input id="flight-date" type="date" required value={form.date}
            min={shiftDay(trip.startDate, -TRANSPORT_MARGIN_DAYS)} max={shiftDay(trip.endDate, TRANSPORT_MARGIN_DAYS)} onChange={(e) => set({ date: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="flight-travelers">Travelers</Label>
          <Input id="flight-travelers" type="number" min={1} required className="w-20" value={form.travelers}
            onChange={(e) => set({ travelers: e.target.value })} />
        </div>
        <Button type="submit" variant="outline">Find flights</Button>
      </form>
      {loading && <p>Searching...</p>}
      {error && <ErrorAlert message={error.message} />}
      {data?.flightSearch.length === 0 && <p>No flights found. Test data only covers some routes.</p>}
      <ul>
        {data?.flightSearch.map((flight) => (
          <li key={flight.flightNumber} className="flex flex-col gap-1 py-1">
            <span>{flight.airline} {flight.flightNumber} · {formatTime(flight.departure)} → {formatTime(flight.arrival)} · {flight.stops === 0 ? "nonstop" : `${flight.stops} stop`} · {formatPrice(flight.totalPrice, flight.currency)}</span>
            <AddToTripButton
              name={flight.flightNumber}
              input={flightToItem(flight, trip.id, Number(searched!.travelers))}
              added={trip.items.some((item) => item.sourceKey === flightSourceKey(flight))}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

interface FlightForm {
  origin: string;
  destination: string;
  date: string;
  travelers: string;
}

export interface FlightSearchState {
  form: FlightForm;
  searched: FlightForm | null;
}

interface FlightSearchProps {
  trip: TripFieldsFragment;
  state: FlightSearchState;
  onChange: (state: FlightSearchState) => void;
}

export default FlightSearch
