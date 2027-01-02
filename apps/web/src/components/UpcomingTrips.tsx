import { Link } from 'react-router-dom'
import type { MyTripsQuery } from '../gql/graphql'
import { getDaysLeft } from '@/lib/utils'
import { formatRoute } from '../lib/destinations'
import { Card, CardDescription, CardHeader, CardTitle, Badge } from '@/components/ui'

const UpcomingTrips = ({ trips }: UpcomingTripsProps) => {
    return (
        <section>
            <h2 className="font-bold flex justify-center my-10">Upcoming Trips</h2>
            {trips.length === 0 ? (<>No trips</>) :
                (
                    <div className="flex flex-row flex-wrap px-6 items-center justify-center gap-6">
                        {trips.map((trip) => (
                            <Link key={trip.id} to={`/trips/${trip.id}`}>
                                <Card size="sm" className="w-80 max-w-full">
                                    <CardHeader>
                                        <CardTitle>{trip.title}</CardTitle>
                                        <CardDescription>
                                            <Badge variant="secondary">{trip.type}</Badge>
                                            <div>{formatRoute(trip.destinations)}</div>
                                            <div>{trip.startDate} - {trip.endDate}</div>
                                            <div>{getDaysLeft(trip.startDate)}</div>
                                            <div>{trip.budget}</div>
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

interface UpcomingTripsProps {
    trips: MyTripsQuery['myTrips']
}

export default UpcomingTrips