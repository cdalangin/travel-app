import { Link } from 'react-router-dom'
import type { MyTripsQuery } from '../gql/graphql'
import { formatRoute } from '../lib/destinations'
import { Card, CardAction, CardTitle, CardDescription, CardHeader } from "@/components/ui"

const AllTrips = ({ trips }: Props) => {
    return (
        <section>
            <h2 className="font-bold flex justify-center my-10">All Trips</h2>
            {trips.length === 0 ? (
                <>NO TRIPS</>
            ) : (
                <div className="flex flex-row flex-wrap px-6 items-center justify-center gap-6">
                    {trips.map((trip) => (
                        <Link key={trip.id} to={`/trips/${trip.id}`}>
                            <Card size="sm" className="relative w-80 max-w-full pt-0">
                                <div className="absolute inset-0 z-30 aspect-video bg-black/35" />
                                <img
                                    src="https://avatar.vercel.sh/shadcn1"
                                    alt="Event cover"
                                    className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40"
                                />
                                <CardHeader>
                                    <CardAction>
                                    </CardAction>
                                    <CardTitle>{trip.title}</CardTitle>
                                    <CardDescription>
                                        <div>{formatRoute(trip.destinations)}</div>
                                        {trip.startDate} - {trip.endDate}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </Link>
                    ))}
                </div>
            )
            }
        </section>
    )
}

interface Props {
    trips: MyTripsQuery['myTrips']
}

export default AllTrips
