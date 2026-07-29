import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Welcome from './pages/Welcome';
import Quiz from './pages/Quiz';
import Routine from './pages/Routine';
import Tracker from './pages/Tracker';
import Charts from './pages/Charts';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-rose-50">
        {/* Navbar is outside Routes so it stays on every page */}
        <Navbar />

        {/* pt-16 pushes content below the fixed navbar */}
        <main className="pt-16">
          <Routes>
            <Route path="/"        element={<Welcome />} />
            <Route path="/quiz"    element={<Quiz />} />
            <Route path="/routine" element={<Routine />} />
            <Route path="/tracker" element={<Tracker />} />
            <Route path="/charts"  element={<Charts />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
