import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@apollo/client/react'
import { graphql } from '../gql'
import '../lib/tripFragments'

const TRIP_QUERY = graphql(`
  query Trip($id: ID!) {
    trip(id: $id) { ...TripFields }
  }
`)

export default function TripPage() {
  const { tripId } = useParams<{ tripId: string }>()
  const { data, loading, error } = useQuery(TRIP_QUERY, {
    variables: { id: tripId! },
    skip: !tripId,
  })

  if (loading) return <p>Loading…</p>
  if (error) return <p>Error: {error.message}</p>
  if (!data?.trip) return <p>Trip not found</p>

  const trip = data.trip
  return (
    <section>
      <Link to="/">← All trips</Link>
      <h2>{trip.title}</h2>
      <p>
        {trip.type} · {trip.startDate} – {trip.endDate}
        {trip.budget != null && ` · Budget ${trip.budget}`}
      </p>
      {trip.items.length === 0 ? (
        <p>No items yet</p>
      ) : (
        <ul>
          {trip.items.map((item) => (
            <li key={item.id}>{item.dayDate} – {item.title} ({item.category})</li>
          ))}
        </ul>
      )}
    </section>
  )
}
