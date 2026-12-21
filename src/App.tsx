
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import LandingPage from './pages/LandingPage'
import OptimizerPage from './pages/OptimizerPage'
import ResultsPage from './pages/ResultsPage'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Page not found</h1>
        <a
          href="/"
          className="mt-5 inline-block text-cyan-400 hover:text-cyan-300"
        >
          Return home
        </a>
      </div>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/optimizer" element={<OptimizerPage />} />
        <Route path="/report/:reportId" element={<ResultsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
