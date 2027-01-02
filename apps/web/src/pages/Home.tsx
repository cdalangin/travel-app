import { useQuery } from '@apollo/client/react'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { format } from 'date-fns'

import { graphql } from '../gql'
import { DialogTrigger } from '@/components/ui'
import TripDialog from '@/components/TripDialog'
import AllTrips from '@/components/AllTrips'
import UpcomingTrips from '@/components/UpcomingTrips';
import '../lib/tripFragments'
import ErrorAlert from "@/components/ErrorAlert";

const MY_TRIPS_QUERY = graphql(`
  query MyTrips {
    myTrips { ...TripFields }
  }
`)

const newTripDialogHandler = ReactDialog.createHandle<string>();

function getUpcomingTrips<T extends { startDate: string }>(trips: T[]): T[] {
  const today = format(new Date(), 'yyyy-MM-dd')
  return trips.filter((trip) => trip.startDate > today)
}

export default function Home() {
  const { data, loading, error } = useQuery(MY_TRIPS_QUERY)

  if (loading) return <p>Loading…</p>
  if (error) return <ErrorAlert message={error.message} />
  return (
    <section>
      <UpcomingTrips trips={getUpcomingTrips(data?.myTrips ?? [])} />
      <DialogTrigger handle={newTripDialogHandler} className="fixed bottom-6 right-6 z-40 flex size-14 cursor-pointer items-center justify-center rounded-full bg-sky-200 text-3xl shadow-lg hover:bg-sky-300 color-white" aria-label='New Trip'>+</DialogTrigger>
      <TripDialog triggerHandler={newTripDialogHandler} />
      <AllTrips trips={data?.myTrips ?? []} />
    </section>
  )
}
