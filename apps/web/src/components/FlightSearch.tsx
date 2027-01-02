import { useState, type FormEvent } from "react"
import { useQuery } from "@apollo/client/react"

import { Button, Input, Label } from "@/components/ui"
import { graphql } from "../gql"
import { formatPrice } from "@/lib/utils"

const FLIGHT_SEARCH = graphql(`
  query FlightSearch($origin: String!, $destination: String!, $date: String!, $travelers: Int!) {
    flightSearch(origin: $origin, destination: $destination, date: $date, travelers: $travelers) {
      airline flightNumber departure arrival stops totalPrice currency
    }
  }
`)

const formatTime = (value: string) => value.slice(0, 16).replace("T", " ")

const FlightSearch = ({ start }: { start: string }) => {
  const [form, setForm] = useState({ origin: "", destination: "", date: start, travelers: "1" })
  const [searched, setSearched] = useState<typeof form | null>(null)
  const { data, loading, error } = useQuery(FLIGHT_SEARCH, {
    variables: { ...searched!, travelers: Number(searched?.travelers) },
    skip: !searched,
  })

  const set = (changes: Partial<typeof form>) => setForm({ ...form, ...changes })

  const search = (e: FormEvent) => {
    e.preventDefault()
    setSearched(form)
  }

  return (
    <section aria-label="Flights" className="flex flex-col gap-2">
      <h3>Flights</h3>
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
          <Input id="flight-date" type="date" required value={form.date} onChange={(e) => set({ date: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="flight-travelers">Travelers</Label>
          <Input id="flight-travelers" type="number" min={1} required className="w-20" value={form.travelers}
            onChange={(e) => set({ travelers: e.target.value })} />
        </div>
        <Button type="submit" variant="outline">Find flights</Button>
      </form>
      {loading && <p>Searching...</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {data?.flightSearch.length === 0 && <p>No flights found. Test data only covers some routes.</p>}
      <ul>
        {data?.flightSearch.map((flight) => (
          <li key={flight.flightNumber}>
            {flight.airline} {flight.flightNumber} · {formatTime(flight.departure)} → {formatTime(flight.arrival)} · {flight.stops === 0 ? "nonstop" : `${flight.stops} stop`} · {formatPrice(flight.totalPrice, flight.currency)}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FlightSearch
