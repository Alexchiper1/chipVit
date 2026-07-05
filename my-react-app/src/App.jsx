import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './lib/store'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import ProfileSetup from './pages/ProfileSetup'
import Dashboard from './pages/Dashboard'
import LogFood from './pages/LogFood'
import Recommendations from './pages/Recommendations'
import History from './pages/History'
import Medical from './pages/Medical'
import Dietary from './pages/Dietary'
import Nicotine from './pages/Nicotine'
import Settings from './pages/Settings'
import ProfileHub from './pages/ProfileHub'

// Require a signed-in user with a completed profile for app pages.
function Protected({ children }) {
  const { state } = useStore()
  const loc = useLocation()
  if (!state.user) return <Navigate to="/" replace />
  if (!state.profile || !state.profile.age) return <Navigate to="/setup" replace state={{ from: loc.pathname }} />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/setup" element={<ProfileSetup />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/log" element={<Protected><LogFood /></Protected>} />
      <Route path="/recommendations" element={<Protected><Recommendations /></Protected>} />
      <Route path="/history" element={<Protected><History /></Protected>} />
      <Route path="/medical" element={<Protected><Medical /></Protected>} />
      <Route path="/dietary" element={<Protected><Dietary /></Protected>} />
      <Route path="/nicotine" element={<Protected><Nicotine /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
      <Route path="/profile" element={<Protected><ProfileHub /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </StoreProvider>
  )
}
