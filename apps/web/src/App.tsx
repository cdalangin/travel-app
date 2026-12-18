import { Route, Routes } from 'react-router-dom'
import Me from './Me'

type AppProps = { signOut?: () => void }

function Home({ signOut }: AppProps) {
  return (
    <main>
      <h1>Travel App</h1>
      <p>Home placeholder</p>
      <Me />
      <button type="button" onClick={signOut}>
        Sign out
      </button>
    </main>
  )
}

export default function App({ signOut }: AppProps) {
  return (
    <Routes>
      <Route path="/" element={<Home signOut={signOut} />} />
    </Routes>
  )
}
