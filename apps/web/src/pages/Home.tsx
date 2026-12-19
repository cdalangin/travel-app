import { useQuery } from '@apollo/client/react'
import { graphql } from '../gql'
import NewTrip from '../components/NewTrip'

const MY_TRIPS_QUERY = graphql(`
  query MyTrips {
    myTrips {
      id
      title
      type
      startDate
      items { id title category dayDate position }
    }
  }
`)

export default function Home() {
  const { data, loading, error } = useQuery(MY_TRIPS_QUERY)

  if (loading) return <p>Loading…</p>
  if (error) return <p>Error: {error.message}</p>
  return (
    <>
        <div>
            <NewTrip />
        </div>
        <ul>
            {data?.myTrips.map((trip) => (
                <li key={trip.id}>
                    {trip.title} ({trip.type}, {trip.startDate}) – {trip.items.length} items
                </li>
            ))}
        </ul>
    </>
    
  )
}
