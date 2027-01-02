import { graphql } from '../gql'

// Shared by the trip list and the trip page so the Apollo cache can serve
// trip(id) from the entities already stored by myTrips.
export const TRIP_FIELDS = graphql(`
  fragment TripFields on Trip {
    id
    title
    type
    startDate
    endDate
    budget
    items { ...TripItemFields }
    destinations { id placeId city country arrivalDate departureDate }
  }
`)

export const TRIP_ITEM_FIELDS = graphql(`
  fragment TripItemFields on TripItem {
    id title category startTime description dayDate position endTime endDate cost sourceKey
  }
`)