import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Standings from './pages/Standings'
import Calendar from './pages/Calendar'
import Live from './pages/Live'
import Results from './pages/Results'
import Telemetry from './pages/Telemetry'
import HeadToHead from './pages/HeadToHead'

export default function App() {
  return (
    <div className="min-h-screen bg-f1-dark">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Standings />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/live" element={<Live />} />
          <Route path="/results" element={<Results />} />
          <Route path="/telemetry" element={<Telemetry />} />
          <Route path="/head-to-head" element={<HeadToHead />} />
        </Routes>
      </main>
    </div>
  )
}
