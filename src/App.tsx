
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import LandingPage from './pages/LandingPage'
import OptimizerPage from './pages/OptimizerPage'
import ResultsPage from './pages/ResultsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/optimizer" element={<OptimizerPage />} />
        <Route path="/report/:reportId" element={<ResultsPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
