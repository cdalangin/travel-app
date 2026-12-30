import { useMutation } from '@apollo/client/react'

import { graphql } from '../gql'
import './tripFragments'

const UPDATE_TRIP_ITEM = graphql(`
  mutation UpdateTripItem($id: ID!, $input: UpdateTripItemInput!) {
    updateTripItem(id: $id, input: $input) { ...TripItemFields }
  }
`)

const DELETE_TRIP_ITEM = graphql(`
  mutation DeleteTripItem($id: ID!) {
    deleteTripItem(id: $id)
  }
`)

export const useUpdateTripItem = () => useMutation(UPDATE_TRIP_ITEM)

export const useDeleteTripItem = () =>
  useMutation(DELETE_TRIP_ITEM, {
    update(cache, { data }) {
      if (!data) return
      cache.evict({ id: cache.identify({ __typename: 'TripItem', id: data.deleteTripItem }) })
      cache.gc()
    },
  })
