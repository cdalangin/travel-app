import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home';

type AppProps = { signOut?: () => void }

function Layout({ signOut }: AppProps) {
  return (
    <main>
      <h1>Travel App</h1>
      <p>Home placeholder</p>
      <Home />
      <button type="button" onClick={signOut}>
        Sign out
      </button>
    </main>
  )
}

export default function App({ signOut }: AppProps) {
  return (
    <Routes>
      <Route path="/" element={<Layout signOut={signOut} />} />
    </Routes>
  )
}
