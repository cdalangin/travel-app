/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query CitySearch($query: String!) {\n    citySearch(query: $query) { placeId city country }\n  }\n": typeof types.CitySearchDocument,
    "\n  query FlightSearch($origin: String!, $destination: String!, $date: String!, $travelers: Int!) {\n    flightSearch(origin: $origin, destination: $destination, date: $date, travelers: $travelers) {\n      airline flightNumber origin destination departure arrival durationMinutes stops totalPrice currency\n    }\n  }\n": typeof types.FlightSearchDocument,
    "\n  query HotelSearch($tripId: ID!, $destinationId: ID!, $guests: Int!) {\n    hotelSearch(tripId: $tripId, destinationId: $destinationId, guests: $guests) {\n      name stars rating rooms totalPrice currency checkInTime\n    }\n  }\n": typeof types.HotelSearchDocument,
    "\n  mutation CreateTrip($input: CreateTripInput!) {\n    createTrip(input: $input) { ...TripFields }\n  }  \n": typeof types.CreateTripDocument,
    "\n  mutation UpdateTrip($id: ID!, $input: CreateTripInput!) {\n    updateTrip(id: $id, input: $input) { ...TripFields }\n  }\n": typeof types.UpdateTripDocument,
    "\n  mutation DeleteTrip($id: ID!) {\n    deleteTrip(id: $id)\n  }\n": typeof types.DeleteTripDocument,
    "\n  fragment TripFields on Trip {\n    id\n    title\n    type\n    startDate\n    endDate\n    budget\n    items { ...TripItemFields }\n    destinations { id placeId city country arrivalDate departureDate }\n  }\n": typeof types.TripFieldsFragmentDoc,
    "\n  fragment TripItemFields on TripItem {\n    id title category startTime description dayDate position endTime endDate cost sourceKey\n  }\n": typeof types.TripItemFieldsFragmentDoc,
    "\n  mutation CreateTripItem($input: CreateTripItemInput!) {\n    createTripItem(input: $input) { ...TripItemFields }\n  }\n": typeof types.CreateTripItemDocument,
    "\n  mutation UpdateTripItem($id: ID!, $input: UpdateTripItemInput!) {\n    updateTripItem(id: $id, input: $input) { ...TripItemFields }\n  }\n": typeof types.UpdateTripItemDocument,
    "\n  mutation DeleteTripItem($id: ID!) {\n    deleteTripItem(id: $id)\n  }\n": typeof types.DeleteTripItemDocument,
    "\n  query MyTrips {\n    myTrips { ...TripFields }\n  }\n": typeof types.MyTripsDocument,
    "\n  query Trip($id: ID!) {\n    trip(id: $id) {\n      ...TripFields\n    }\n  }\n": typeof types.TripDocument,
};
const documents: Documents = {
    "\n  query CitySearch($query: String!) {\n    citySearch(query: $query) { placeId city country }\n  }\n": types.CitySearchDocument,
    "\n  query FlightSearch($origin: String!, $destination: String!, $date: String!, $travelers: Int!) {\n    flightSearch(origin: $origin, destination: $destination, date: $date, travelers: $travelers) {\n      airline flightNumber origin destination departure arrival durationMinutes stops totalPrice currency\n    }\n  }\n": types.FlightSearchDocument,
    "\n  query HotelSearch($tripId: ID!, $destinationId: ID!, $guests: Int!) {\n    hotelSearch(tripId: $tripId, destinationId: $destinationId, guests: $guests) {\n      name stars rating rooms totalPrice currency checkInTime\n    }\n  }\n": types.HotelSearchDocument,
    "\n  mutation CreateTrip($input: CreateTripInput!) {\n    createTrip(input: $input) { ...TripFields }\n  }  \n": types.CreateTripDocument,
    "\n  mutation UpdateTrip($id: ID!, $input: CreateTripInput!) {\n    updateTrip(id: $id, input: $input) { ...TripFields }\n  }\n": types.UpdateTripDocument,
    "\n  mutation DeleteTrip($id: ID!) {\n    deleteTrip(id: $id)\n  }\n": types.DeleteTripDocument,
    "\n  fragment TripFields on Trip {\n    id\n    title\n    type\n    startDate\n    endDate\n    budget\n    items { ...TripItemFields }\n    destinations { id placeId city country arrivalDate departureDate }\n  }\n": types.TripFieldsFragmentDoc,
    "\n  fragment TripItemFields on TripItem {\n    id title category startTime description dayDate position endTime endDate cost sourceKey\n  }\n": types.TripItemFieldsFragmentDoc,
    "\n  mutation CreateTripItem($input: CreateTripItemInput!) {\n    createTripItem(input: $input) { ...TripItemFields }\n  }\n": types.CreateTripItemDocument,
    "\n  mutation UpdateTripItem($id: ID!, $input: UpdateTripItemInput!) {\n    updateTripItem(id: $id, input: $input) { ...TripItemFields }\n  }\n": types.UpdateTripItemDocument,
    "\n  mutation DeleteTripItem($id: ID!) {\n    deleteTripItem(id: $id)\n  }\n": types.DeleteTripItemDocument,
    "\n  query MyTrips {\n    myTrips { ...TripFields }\n  }\n": types.MyTripsDocument,
    "\n  query Trip($id: ID!) {\n    trip(id: $id) {\n      ...TripFields\n    }\n  }\n": types.TripDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CitySearch($query: String!) {\n    citySearch(query: $query) { placeId city country }\n  }\n"): (typeof documents)["\n  query CitySearch($query: String!) {\n    citySearch(query: $query) { placeId city country }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query FlightSearch($origin: String!, $destination: String!, $date: String!, $travelers: Int!) {\n    flightSearch(origin: $origin, destination: $destination, date: $date, travelers: $travelers) {\n      airline flightNumber origin destination departure arrival durationMinutes stops totalPrice currency\n    }\n  }\n"): (typeof documents)["\n  query FlightSearch($origin: String!, $destination: String!, $date: String!, $travelers: Int!) {\n    flightSearch(origin: $origin, destination: $destination, date: $date, travelers: $travelers) {\n      airline flightNumber origin destination departure arrival durationMinutes stops totalPrice currency\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query HotelSearch($tripId: ID!, $destinationId: ID!, $guests: Int!) {\n    hotelSearch(tripId: $tripId, destinationId: $destinationId, guests: $guests) {\n      name stars rating rooms totalPrice currency checkInTime\n    }\n  }\n"): (typeof documents)["\n  query HotelSearch($tripId: ID!, $destinationId: ID!, $guests: Int!) {\n    hotelSearch(tripId: $tripId, destinationId: $destinationId, guests: $guests) {\n      name stars rating rooms totalPrice currency checkInTime\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTrip($input: CreateTripInput!) {\n    createTrip(input: $input) { ...TripFields }\n  }  \n"): (typeof documents)["\n  mutation CreateTrip($input: CreateTripInput!) {\n    createTrip(input: $input) { ...TripFields }\n  }  \n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTrip($id: ID!, $input: CreateTripInput!) {\n    updateTrip(id: $id, input: $input) { ...TripFields }\n  }\n"): (typeof documents)["\n  mutation UpdateTrip($id: ID!, $input: CreateTripInput!) {\n    updateTrip(id: $id, input: $input) { ...TripFields }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTrip($id: ID!) {\n    deleteTrip(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteTrip($id: ID!) {\n    deleteTrip(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment TripFields on Trip {\n    id\n    title\n    type\n    startDate\n    endDate\n    budget\n    items { ...TripItemFields }\n    destinations { id placeId city country arrivalDate departureDate }\n  }\n"): (typeof documents)["\n  fragment TripFields on Trip {\n    id\n    title\n    type\n    startDate\n    endDate\n    budget\n    items { ...TripItemFields }\n    destinations { id placeId city country arrivalDate departureDate }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment TripItemFields on TripItem {\n    id title category startTime description dayDate position endTime endDate cost sourceKey\n  }\n"): (typeof documents)["\n  fragment TripItemFields on TripItem {\n    id title category startTime description dayDate position endTime endDate cost sourceKey\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTripItem($input: CreateTripItemInput!) {\n    createTripItem(input: $input) { ...TripItemFields }\n  }\n"): (typeof documents)["\n  mutation CreateTripItem($input: CreateTripItemInput!) {\n    createTripItem(input: $input) { ...TripItemFields }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTripItem($id: ID!, $input: UpdateTripItemInput!) {\n    updateTripItem(id: $id, input: $input) { ...TripItemFields }\n  }\n"): (typeof documents)["\n  mutation UpdateTripItem($id: ID!, $input: UpdateTripItemInput!) {\n    updateTripItem(id: $id, input: $input) { ...TripItemFields }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTripItem($id: ID!) {\n    deleteTripItem(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteTripItem($id: ID!) {\n    deleteTripItem(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyTrips {\n    myTrips { ...TripFields }\n  }\n"): (typeof documents)["\n  query MyTrips {\n    myTrips { ...TripFields }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Trip($id: ID!) {\n    trip(id: $id) {\n      ...TripFields\n    }\n  }\n"): (typeof documents)["\n  query Trip($id: ID!) {\n    trip(id: $id) {\n      ...TripFields\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;