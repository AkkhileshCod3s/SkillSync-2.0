import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import GraphBackground from './components/GraphBackground'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import PageSkeleton from './components/PageSkeleton'
import { AppProvider, useApp } from './AppContext'
import { ToastProvider } from './ToastContext'
import logoMark from './assets/logo-icon.png'

// Code splitting: each page is downloaded only when the user opens it.
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ProfileSetup = lazy(() => import('./pages/ProfileSetup'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Explore = lazy(() => import('./pages/Explore'))
const Connections = lazy(() => import('./pages/Connections'))
const Sessions = lazy(() => import('./pages/Sessions'))
const LearningPlan = lazy(() => import('./pages/LearningPlan'))
const Profile = lazy(() => import('./pages/Profile'))
const Chat = lazy(() => import('./pages/Chat'))
const Leaderboard = lazy(() => import('./pages/Leaderboard'))
const NotFound = lazy(() => import('./pages/NotFound'))

function Shell() {
  const { pathname } = useLocation()
  const { loading, error, refresh } = useApp()
  const isLanding = pathname === '/'

  return (
    <div className="app">
      {!isLanding && <GraphBackground />}
      <Navbar />
      {error && (
        <div className="app-banner app-banner--error">
          {error}{' '}
          <button type="button" className="btn btn--ghost btn--sm" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      <main className={isLanding ? 'app__main app__main--landing' : 'app__main'}>
        {/* key={pathname}: the boundary resets every time the user opens another page */}
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageSkeleton pathname={pathname} />}>
            {loading ? (
              <PageSkeleton pathname={pathname} />
            ) : (
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/profile/:id" element={<Profile />} />
                <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/connections" element={<ProtectedRoute><Connections /></ProtectedRoute>} />
                <Route path="/sessions" element={<ProtectedRoute><Sessions /></ProtectedRoute>} />
                <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                <Route path="/chat/:partnerId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                <Route path="/learning-plan" element={<ProtectedRoute><LearningPlan /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            )}
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isLanding && (
        <footer className="app__footer">
          <div className="app__footer-inner">
            <span className="app__footer-brand">
              <img src={logoMark} alt="" className="app__footer-mark" aria-hidden="true" />
              SkillSync — peer-to-peer skill exchange
            </span>
            <div className="app__footer-links">
              <Link to="/explore">Explore</Link>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/sessions">Sessions</Link>
              <Link to="/learning-plan">Learning Plan</Link>
              <Link to="/leaderboard">Leaderboard</Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Shell />
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  )
}
