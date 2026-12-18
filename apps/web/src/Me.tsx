import { useQuery } from '@apollo/client/react'
import { graphql } from './gql'

const ME_QUERY = graphql(`
  query Me {
    me {
      id
    }
  }
`)

export default function Me() {
  const { data, loading, error } = useQuery(ME_QUERY)

  if (loading) return <p>Loading…</p>
  if (error) return <p>Error: {error.message}</p>
  return <p>Your ID: {data?.me.id}</p>
}
