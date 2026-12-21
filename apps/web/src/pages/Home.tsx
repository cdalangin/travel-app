import { useQuery } from '@apollo/client/react'
import { graphql } from '../gql'
import NewTrip from '../components/NewTrip'
import AllTrips from '../components/AllTrips'
import '../lib/tripFragments'

const MY_TRIPS_QUERY = graphql(`
  query MyTrips {
    myTrips { ...TripFields }
  }
`)

export default function Home() {
  const { data, loading, error } = useQuery(MY_TRIPS_QUERY)

  if (loading) return <p>Loading…</p>
  if (error) return <p>Error: {error.message}</p>
  return (
    <>
      <NewTrip />
      <AllTrips trips={data?.myTrips ?? []} />
    </>
  )
}
