import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './lib/store'
import Layout from './components/Layout'
import Icon from './components/Icon'
import { Disclaimer } from './components/ui'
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
import EditProfile from './pages/EditProfile'
import Allergies from './pages/Allergies'
import Religion from './pages/Religion'

// Require a signed-in user with a completed profile for app pages.
function Protected({ children }) {
  const { state } = useStore()
  const loc = useLocation()
  if (!state.hydrated) return <LoadingScreen />
  if (!state.user) return <Navigate to="/auth?mode=login" replace state={{ from: loc.pathname }} />
  if (!state.profile || !state.profile.age) return <Navigate to="/setup" replace state={{ from: loc.pathname }} />
  return children
}

function AppRoutes() {
  const store = useStore()
  return (
    <>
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
        <Route path="/profile/edit" element={<Protected><EditProfile /></Protected>} />
        <Route path="/allergies" element={<Protected><Allergies /></Protected>} />
        <Route path="/religion" element={<Protected><Religion /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {store.state.pendingImport && <ImportPrompt />}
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

function ImportPrompt() {
  const store = useStore()
  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="h2" style={{ marginBottom: 8 }}>Import your local data?</div>
        <p className="sub">
          We found nutrition history saved in this browser. Import it into this signed-in account, or start fresh with cloud-only data.
        </p>
        <div className="gap-10" style={{ marginTop: 18 }}>
          <button className="btn btn-primary" onClick={() => { void store.importLocalData() }}>
            Import browser data
          </button>
          <button className="btn btn-outline" onClick={() => store.skipLocalImport()}>
            Start fresh
          </button>
        </div>
        <div style={{ marginTop: 14 }}>
          <Disclaimer>Import merges browser data into your signed-in account. SimpleVit provides general nutrition guidance only and is not medical advice.</Disclaimer>
        </div>
      </div>
    </div>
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
