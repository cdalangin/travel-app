import type { Reference } from '@apollo/client'
import { useMutation } from '@apollo/client/react'

import { graphql } from '../gql'
import './tripFragments'

const CREATE_TRIP_ITEM = graphql(`
  mutation CreateTripItem($input: CreateTripItemInput!) {
    createTripItem(input: $input) { ...TripItemFields }
  }
`)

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

export const useCreateTripItem = () =>
  useMutation(CREATE_TRIP_ITEM, { refetchQueries: ["Trip"], awaitRefetchQueries: true })

export const useUpdateTripItem = () => useMutation(UPDATE_TRIP_ITEM)

export const useDeleteTripItem = (tripId: string) =>
  useMutation(DELETE_TRIP_ITEM, {
    update(cache, { data }) {
      if (!data) return
      cache.modify<{ items: Reference[] }>({
        id: cache.identify({ __typename: 'Trip', id: tripId }),
        fields: {
          items: (items, { readField }) => items.filter((item) => readField('id', item) !== data.deleteTripItem),
        },
      })
      cache.evict({ id: cache.identify({ __typename: 'TripItem', id: data.deleteTripItem }) })
      cache.gc()
    },
  })
