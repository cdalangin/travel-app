import { Link, useParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { graphql } from "../gql";
import * as UI from "@/components/ui";
import "../lib/tripFragments";
import TripItemSection from "../components/TripItemSection";
import TripItemDialog from "../components/TripItemDialog";

const TRIP_QUERY = graphql(`
  query Trip($id: ID!) {
    trip(id: $id) {
      ...TripFields
    }
  }
`);

const tripItemDialogHandler = ReactDialog.createHandle<string>();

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
      <Link to="/">← All trips</Link>
      <h2>{trip.title}</h2>
      <p>
        {trip.type} · {trip.startDate} – {trip.endDate}
        {trip.budget != null && ` · Budget ${trip.budget}`}
      </p>
      <UI.DialogTrigger handle={tripItemDialogHandler}>Open</UI.DialogTrigger>
      <TripItemDialog key={trip.id} handle={tripItemDialogHandler} trip={trip} />

      <TripItemSection
        tripItems={trip.items}
        start={trip.startDate}
        triggerHandler={tripItemDialogHandler}
        end={trip.endDate}
      />
    </section>
  );
}
