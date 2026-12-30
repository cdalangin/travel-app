import { useMutation } from '@apollo/client/react'

import { graphql } from '../gql'
import './tripFragments'

const UPDATE_TRIP = graphql(`
  mutation UpdateTrip($id: ID!, $input: CreateTripInput!) {
    updateTrip(id: $id, input: $input) { ...TripFields }
  }
`)

const DELETE_TRIP = graphql(`
  mutation DeleteTrip($id: ID!) {
    deleteTrip(id: $id)
  }
`)

export const useUpdateTrip = () => useMutation(UPDATE_TRIP)

export const useDeleteTrip = () =>
  useMutation(DELETE_TRIP, {
    update(cache, { data }) {
      if (!data) return
      cache.evict({ id: cache.identify({ __typename: 'Trip', id: data.deleteTrip }) })
      cache.gc()
    },
  })
