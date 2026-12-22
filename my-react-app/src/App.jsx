import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './lib/store'
import Layout from './components/Layout'
import Icon from './components/Icon'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import ProfileSetup from './pages/ProfileSetup'
import Dashboard from './pages/Dashboard'
import LogFood from './pages/LogFood'
import Recommendations from './pages/Recommendations'
import History from './pages/History'
import Privacy from './pages/Privacy'
import Dietary from './pages/Dietary'
import Nicotine from './pages/Nicotine'
import Settings from './pages/Settings'
import ProfileHub from './pages/ProfileHub'
import EditProfile from './pages/EditProfile'
import Allergies from './pages/Allergies'
import Religion from './pages/Religion'
import Support from './pages/Support'
import Report from './pages/Report'


// Require a signed-in user with a completed profile for app pages.
function Protected({ children }) {
  const { state } = useStore()
  const loc = useLocation()
  const from = `${loc.pathname}${loc.search}`

  if (!state.hydrated) return <LoadingScreen />
  if (state.authError) return (
    <Layout nav={false}>
      <div className="card" role="alert">
        <h1 className="h2">Account connection unavailable</h1>
        <p className="sub" style={{ margin: '12px 0' }}>{state.authError}</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry connection</button>
        <a className="btn btn-outline" style={{ marginTop: 12 }} href="/auth">Back to sign in</a>
      </div>
    </Layout>
  )
  if (state.user?.consentVersion !== 1) return <Navigate to="/auth?mode=login" replace state={{ from }} />
  if (!state.profile || !state.profile.age) return <Navigate to="/setup" replace state={{ from }} />
  return children
}

function Setup() {
  const { state } = useStore()
  return state.user?.consentVersion === 1 ? <ProfileSetup /> : <Navigate to="/auth" replace />
}

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/log" element={<Protected><LogFood /></Protected>} />
        <Route path="/recommendations" element={<Protected><Recommendations /></Protected>} />
        <Route path="/history" element={<Protected><History /></Protected>} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/dietary" element={<Protected><Dietary /></Protected>} />
        <Route path="/nicotine" element={<Protected><Nicotine /></Protected>} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Protected><ProfileHub /></Protected>} />
        <Route path="/profile/edit" element={<Protected><EditProfile /></Protected>} />
        <Route path="/allergies" element={<Protected><Allergies /></Protected>} />
        <Route path="/religion" element={<Protected><Religion /></Protected>} />
        <Route path="/support" element={<Protected><Support /></Protected>} />
        <Route path="/report" element={<Protected><Report /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function LoadingScreen() {
  return (
    <Layout nav={false} deco>
      <div className="center" style={{ minHeight: '70vh' }}>
        <div className="card soft center" style={{ maxWidth: 320 }}>
          <div className="icon-circle" style={{ margin: '0 auto 10px' }}><Icon name="sparkle" size={20} /></div>
          <div className="h3">Loading your account</div>
          <p className="sub" style={{ marginTop: 6 }}>Syncing your profile and saved nutrition history.</p>
        </div>
      </div>
    </Layout>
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
