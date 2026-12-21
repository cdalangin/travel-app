import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Header from './components/Header';
import TripPage from './pages/TripPage';

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trips/:tripId" element={<TripPage />} />
        </Routes>
      </main>
    </>
  )
}
