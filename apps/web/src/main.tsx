import './amplify'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ApolloProvider } from '@apollo/client/react'
import { Authenticator } from '@aws-amplify/ui-react'
import '@aws-amplify/ui-react/styles.css'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { client } from './apollo'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Authenticator signUpAttributes={['email']}>
      {({ signOut }) => (
        <ApolloProvider client={client}>
          <BrowserRouter>
            <App signOut={signOut} />
          </BrowserRouter>
        </ApolloProvider>
      )}
    </Authenticator>
  </StrictMode>,
)
