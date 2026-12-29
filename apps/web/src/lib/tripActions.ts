import { useState } from 'react'
import type { CreateTripInput } from '../gql/graphql'

// Placeholders until the API has updateTrip and deleteTrip. They return the same
// [mutate, state] shape as Apollo's useMutation, so the dialogs won't need to change much.
const useNotConnected = <V,>(message: string) => {
  const [error, setError] = useState<Error>()

  const mutate = async (variables: V): Promise<void> => {
    const notConnected = new Error(message)
    console.info(message, variables)
    setError(notConnected)
    throw notConnected
  }

  return [mutate, { loading: false, error, reset: () => setError(undefined) }] as const
}

export const useUpdateTrip = () =>
  useNotConnected<{ id: string; input: CreateTripInput }>("Saving changes isn't connected yet")

export const useDeleteTrip = () =>
  useNotConnected<{ id: string }>("Deleting trips isn't connected yet")
