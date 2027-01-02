export interface CityValue {
  placeId: string;
  city: string;
  country: string;
}

export interface DestinationValue {
  key: string;
  city: CityValue | null;
  arrival: string;
  departure: string;
}

let nextKey = 0

export const newDestination = (values: Partial<Omit<DestinationValue, "key">> = {}): DestinationValue => ({
  key: `destination-${nextKey++}`, city: null, arrival: "", departure: "", ...values,
})

export const resolveDates = (destinations: DestinationValue[], start: string, end: string) =>
  destinations.map((destination, index) => {
    if (destinations.length === 1) return { ...destination, arrival: start, departure: end }
    return {
      ...destination,
      arrival: destination.arrival || (index === 0 ? start : ""),
      departure: destination.departure || (index === destinations.length - 1 ? end : ""),
    }
  })

export const validateDestinations = (destinations: DestinationValue[], start: string, end: string) => {
  if (destinations.some((d) => !d.city)) return "Choose a city from the list"
  if (!start || !end) return undefined

  let previousDeparture = ""
  for (const { city, arrival, departure } of resolveDates(destinations, start, end)) {
    const name = city!.city
    if (!arrival || !departure) return `Add dates for ${name}`
    if (departure < arrival) return `${name}: departure can't be before arrival`
    if (arrival < start || departure > end) return `${name}: dates must be within the trip`
    if (arrival < previousDeparture) return `${name}: dates overlap the previous city`
    previousDeparture = departure
  }
  return undefined
}

export const formatRoute = (destinations: { city: string; country: string }[], showAll?: boolean) => {
  if (destinations.length === 0) return ""
  if (destinations.length === 1) return `${destinations[0]!.city}, ${destinations[0]!.country}`

  const cities = destinations.map((d) => d.city)
  if (cities.length <= 3 || showAll) return cities.join(" → ")
  return `${cities.slice(0, 2).join(" → ")} +${cities.length - 2}`
}
