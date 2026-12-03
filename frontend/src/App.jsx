
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Contact from './pages/Contact'
import ContactFormPage from './pages/ContactFormPage'
import Careers from './pages/Careers'
import PatientsVisitors from './pages/PatientsVisitors'
import AboutUs from './pages/AboutUs'
import ServicesPage from './pages/ServicesPage'

import AdminLayout from './components/AdminLayout'

import Dashboard from './pages/Dashboard'
import Services from './pages/Services'
import Departments from './pages/Departments'
import HospitalLeadership from './pages/HospitalLeadership'
import FAQs from './pages/FAQs'
import InsurancePartners from './pages/InsurancePartners'
import News from './pages/News'
import ContactInformation from './pages/ContactInformation'
import FeedbackComplaints from './pages/FeedbackComplaints'
import Settings from './pages/Settings'

import './App.css'
import './Admin.css'

// Handles scrolling on the public website
function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''))

      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, hash])

  return null
}

// Administrator login page
// Administrator login page
function AdminLogin({ onLogin, error, loading }) {
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    onLogin(
      formData.get('email'),
      formData.get('password'),
      formData.get('remember') === 'on'
    )
  }

  return (
    <div className="login-page">
      <div className="login-decoration login-decoration-one"></div>
      <div className="login-decoration login-decoration-two"></div>

      <div className="login-container">
        <div className="login-brand-panel">
          <div className="login-brand-content">
            <div className="login-brand-logo">RFH</div>
            <p className="login-brand-label">RUAI FAMILY HOSPITAL</p>

            <h1>
              Caring for a
              <br />
              Healthier Community.
            </h1>

            <p className="login-brand-description">
              Welcome to the hospital administration portal.
              Manage hospital information and keep our community
              informed through one central platform.
            </p>

            <div className="login-brand-footer">
              <span className="login-brand-line"></span>
              <span>Professional care. Better information.</span>
            </div>
          </div>

          <div className="login-brand-circle"></div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-content">
            <div className="login-mobile-logo">RFH</div>

            <div className="login-heading">
              <span className="login-eyebrow">ADMINISTRATION PORTAL</span>
              <h2>Welcome back</h2>
              <p>
                Sign in to access your hospital content
                management dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="login-input-group">
                <label htmlFor="admin-email">Email address</label>

                <div className="login-input-wrapper">
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email address"
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="admin-password">Password</label>

                <div className="login-input-wrapper">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="login-options">
                <label className="remember-option">
                  <input type="checkbox" name="remember" />
                  <span>Remember me</span>
                </label>

                <span className="forgot-password-text">
                  Forgot password?
                </span>
              </div>

              {error && (
                <p style={{ color: '#c0392b', marginBottom: '15px' }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
                <span>→</span>
              </button>
            </form>

            <div className="login-security-note">
              <span>♢</span>
              <p>
                This area is intended for authorised hospital
                administrators only.
              </p>
            </div>
          </div>

          <div className="login-copyright">
            © {new Date().getFullYear()} Ruai Family Hospital
          </div>
        </div>
      </div>
    </div>
  )
}

// Administrator dashboard and page navigation
function AdminPortal({ onLogout }) {
  const [activePage, setActivePage] = useState('Dashboard')

  function handleNavigation(page) {
    if (page === 'Logout') {
      onLogout()
      return
    }

    setActivePage(page)
  }

  function renderPage() {
    switch (activePage) {
      case 'Dashboard':
        return <Dashboard />

      case 'Services':
        return <Services />

      case 'Departments':
        return <Departments />

        case 'Leadership':
  return <HospitalLeadership />

              case 'FAQs':
        return <FAQs />

        case 'Insurance Partners':
  return <InsurancePartners />

      case 'News & Announcements':
        return <News />

      case 'Contact Information':
        return <ContactInformation />

      case 'Feedback & Complaints':
        return <FeedbackComplaints />

      case 'Settings':
        return <Settings />

      default:
        return <Dashboard />
    }
  }

  return (
    <AdminLayout
      pageTitle={activePage}
      activePage={activePage}
      onNavigate={handleNavigation}
      onLogout={onLogout}
    >
      {renderPage()}
    </AdminLayout>
  )
}

// Main application
function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return Boolean(
      localStorage.getItem('rfh_access_token') ||
      sessionStorage.getItem('rfh_access_token')
    )
  })

  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  async function handleLogin(email, password, remember) {
    setLoginError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || data.email?.[0] || 'Invalid email or password.'
        )
      }

      if (data.user?.role !== 'super_admin') {
        throw new Error(
          'This account does not have permission to access the administration portal.'
        )
      }

      const storage = remember ? localStorage : sessionStorage

      const otherStorage = remember ? sessionStorage : localStorage
      otherStorage.removeItem('rfh_access_token')
      otherStorage.removeItem('rfh_refresh_token')
      otherStorage.removeItem('rfh_admin_user')

      storage.setItem('rfh_access_token', data.access)
      storage.setItem('rfh_refresh_token', data.refresh)
      storage.setItem('rfh_admin_user', JSON.stringify(data.user))

      setIsLoggedIn(true)
      navigate('/admin', { replace: true })
    } catch (error) {
      setLoginError(
        error.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Make sure the Django backend is running.'
          : error.message
      )
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('rfh_access_token')
    localStorage.removeItem('rfh_refresh_token')
    localStorage.removeItem('rfh_admin_user')

    sessionStorage.removeItem('rfh_access_token')
    sessionStorage.removeItem('rfh_refresh_token')
    sessionStorage.removeItem('rfh_admin_user')

    setIsLoggedIn(false)
    navigate('/admin/login', { replace: true })
  }

  return (
    <>
      <ScrollToHash />

      <Routes>
        <Route
          path="/admin/login"
          element={
            isLoggedIn
              ? <Navigate to="/admin" replace />
              : (
                <AdminLogin
                  onLogin={handleLogin}
                  error={loginError}
                  loading={loading}
                />
              )
          }
        />

        <Route
          path="/admin/*"
          element={
            isLoggedIn
              ? <AdminPortal onLogout={handleLogout} />
              : <Navigate to="/admin/login" replace />
          }
        />

        <Route
          path="/*"
          element={
            <div className="app-layout">
              <Navbar />

              <main className="app-main">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<AboutUs />} />

                  <Route
                    path="/services"
                    element={<ServicesPage mode="all" />}
                  />

                  <Route
                    path="/services/clinical"
                    element={<ServicesPage mode="clinical" />}
                  />

                  <Route
                    path="/services/support"
                    element={<ServicesPage mode="support" />}
                  />

                  <Route
                    path="/patients-visitors"
                    element={<PatientsVisitors />}
                  />

                  <Route path="/careers" element={<Careers />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route
                    path="/contact/feedback"
                    element={<ContactFormPage />}
                  />
                  <Route
                    path="/contact/concern"
                    element={<ContactFormPage />}
                  />
                </Routes>
              </main>

              <Footer />
            </div>
          }
        />
      </Routes>
    </>
  )
}
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App