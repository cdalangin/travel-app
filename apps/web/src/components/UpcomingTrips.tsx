import { Link } from 'react-router-dom'
import type { MyTripsQuery } from '../gql/graphql'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { Card, CardDescription, CardHeader, CardTitle, Badge } from '@/components/ui'

function getDaysLeft(startDate: string): number {
    return differenceInCalendarDays(parseISO(startDate), new Date())
}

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
                                            <div>{trip.startDate} - {trip.endDate}</div>
                                            <div>{getDaysLeft(trip.startDate) === 1 ? "1 day left" : `${getDaysLeft(trip.startDate)} days left`}</div>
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