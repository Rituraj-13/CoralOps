import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import EvaluationResultPage from './pages/EvaluationResultPage'
import HistoryPage from './pages/HistoryPage'
import DocumentationPage from './pages/DocumentationPage'

export default function App() {
  return (
    <div className="min-h-screen bg-background text-text">
      <Routes>
        <Route path="/"                  element={<LandingPage />} />
        <Route path="/dashboard"         element={<Dashboard />} />
        <Route path="/evaluations/:id"   element={<EvaluationResultPage />} />
        <Route path="/history"           element={<HistoryPage />} />
        <Route path="/docs"              element={<DocumentationPage />} />
        <Route path="/docs/:slug"        element={<DocumentationPage />} />
      </Routes>
    </div>
  )
}
