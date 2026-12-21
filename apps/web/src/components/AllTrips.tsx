import { Link } from 'react-router-dom'
import type { MyTripsQuery } from '../gql/graphql'
import { Card, CardAction, CardTitle, CardDescription, CardHeader, CardFooter } from "@/components/ui"

const AllTrips = ({ trips }: Props) => {
    return (
        <>
            {trips.length === 0 ? (
                <>NO TRIPS</>
            ) : (
                <ul>
                    {trips.map((trip) => (
                        <Card className="relative mx-auto w-full max-w-sm pt-0" key={trip.id}>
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
                                {trip.startDate} - {trip.endDate}
                                </CardDescription>
                            </CardHeader>
                            <CardFooter>
                                <Link to={`/trips/${trip.id}`}>View Trip</Link>
                            </CardFooter>
                        </Card>
                    ))}
                </ul>
            )
            }
        </>
    )
}

interface Props {
    trips: MyTripsQuery['myTrips']
}

export default AllTrips
