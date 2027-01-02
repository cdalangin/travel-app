import { Link, useParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { graphql } from "../gql";
import { DialogTrigger, Badge, Button } from "@/components/ui";
import "../lib/tripFragments";
import { formatRoute } from "../lib/destinations";
import { getDaysLeft } from "@/lib/utils";
import TripItemSection from "../components/TripItemSection";
import TripItemDialog from "../components/TripItemDialog";
import EditTripItemDialog from "../components/EditTripItemDialog";
import DeleteTripItemDialog from "../components/DeleteTripItemDialog";
import type { TripItemFieldsFragment } from "../gql/graphql";
import TripDialog from "../components/TripDialog";
import DeleteTripDialog from "../components/DeleteTripDialog";
import FlightSearch from "../components/FlightSearch";
import HotelSearch from "../components/HotelSearch";

const TRIP_QUERY = graphql(`
  query Trip($id: ID!) {
    trip(id: $id) {
      ...TripFields
    }
  }
`);

const tripItemDialogHandler = ReactDialog.createHandle<string>();
const editTripItemDialogHandler = ReactDialog.createHandle<TripItemFieldsFragment>();
const deleteTripItemDialogHandler = ReactDialog.createHandle<TripItemFieldsFragment>();
const editTripDialogHandler = ReactDialog.createHandle<string>();
const deleteTripDialogHandler = ReactDialog.createHandle<string>();

export default function TripPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const { data, loading, error } = useQuery(TRIP_QUERY, {
    variables: { id: tripId! },
    skip: !tripId,
  });

  if (loading && !data) return <p>Loading…</p>;
  if (error) return <p>Error: {error.message}</p>;
  if (!data?.trip) return <p>Trip not found</p>;

  const trip = data.trip;
  return (
    <section>
      <Link to="/" className="">← All trips</Link>
      <div>
        <h2>{trip.title}</h2>
        <p>{formatRoute(trip.destinations, true)}</p>
        <p>{trip.startDate} – {trip.endDate}</p>
        <p>{trip.budget != null && ` · Budget ${trip.budget}`}</p>
        <Badge>{trip.type}</Badge>
        <p>{getDaysLeft(trip.startDate)}</p>
      </div>
      <div>
        <DialogTrigger handle={editTripDialogHandler} render={<Button variant="secondary">Edit Trip</Button>} />
        <DialogTrigger handle={deleteTripDialogHandler} render={<Button variant="destructive">Delete Trip</Button>} />
      </div>
      <TripDialog key={`edit-${trip.id}`} triggerHandler={editTripDialogHandler} trip={trip} />
      <DeleteTripDialog key={`delete-${trip.id}`} triggerHandler={deleteTripDialogHandler} trip={trip} />
      <DialogTrigger handle={tripItemDialogHandler} className="fixed bottom-6 right-6 z-40 flex size-14 cursor-pointer items-center justify-center rounded-full bg-sky-200 text-3xl shadow-lg hover:bg-sky-300 color-white">+</DialogTrigger>
      <TripItemDialog key={trip.id} handle={tripItemDialogHandler} trip={trip} />

      <EditTripItemDialog handle={editTripItemDialogHandler} trip={trip} />
      <DeleteTripItemDialog key={`delete-item-${trip.id}`} handle={deleteTripItemDialogHandler} tripId={trip.id} />

      <TripItemSection
        editHandler={editTripItemDialogHandler}
        deleteHandler={deleteTripItemDialogHandler}
        tripItems={trip.items}
        start={trip.startDate}
        triggerHandler={tripItemDialogHandler}
        end={trip.endDate}
      />

      <FlightSearch key={`flights-${trip.id}`} start={trip.startDate} />
      <div className="flex flex-col gap-3">
        <h3>Hotels</h3>
        {trip.destinations.map((destination) => (
          <HotelSearch
            key={`${destination.id}-${destination.arrivalDate}-${destination.departureDate}`}
            tripId={trip.id}
            destination={destination}
          />
        ))}
      </div>
    </section>
  );
}
