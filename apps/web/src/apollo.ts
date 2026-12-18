import { ApolloClient, InMemoryCache } from '@apollo/client'
import { SetContextLink } from '@apollo/client/link/context'
import { HttpLink } from '@apollo/client/link/http'
import { fetchAuthSession } from 'aws-amplify/auth'

const authLink = new SetContextLink(async ({ headers }) => {
  const { tokens } = await fetchAuthSession()
  return {
    headers: {
      ...headers,
      authorization: tokens?.accessToken
        ? `Bearer ${tokens.accessToken.toString()}`
        : '',
    },
  }
})

export const client = new ApolloClient({
  link: authLink.concat(new HttpLink({ uri: '/graphql' })),
  cache: new InMemoryCache(),
})
