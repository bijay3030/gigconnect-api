import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import { AuthProvider } from './context/AuthContext'
import RoleProtectedRoute from './routes/RoleProtectedRoute'
import ProtectedRoute from './routes/ProtectedRoute'

import Home from './pages/public/Home'
import ServiceList from './pages/public/ServiceList'
import TechnicianList from './pages/public/TechnicianList'
import TechnicianDetail from './pages/public/TechnicianDetail'
import Register from './pages/public/Register'
import Unauthorized from './pages/public/Unauthorized'
import Workers from './pages/public/Workers'
import WorkerProfile from './pages/public/WorkerProfile'
import AuthPage from './pages/AuthPage'

import UserDashboard from './pages/user/Dashboard'
import UserBookings from './pages/user/Bookings'
import BookingDetail from './pages/user/BookingDetail'
import UserProfile from './pages/user/Profile'

import TechDashboard from './pages/technician/Dashboard'
import TechJobs from './pages/technician/Jobs'
import JobDetail from './pages/technician/JobDetail'
import TechEarnings from './pages/technician/Earnings'
import TechProfile from './pages/technician/Profile'

import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminTechnicians from './pages/admin/Technicians'
import AdminBookings from './pages/admin/Bookings'
import AdminCategories from './pages/admin/Categories'
import AdminReports from './pages/admin/Reports'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<ServiceList />} />
            <Route path="/technicians" element={<TechnicianList />} />
            <Route path="/technicians/:id" element={<TechnicianDetail />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/login" element={<Navigate to="/auth" replace />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/workers" element={<Workers />} />
            <Route
              path="/workers/:id"
              element={<ProtectedRoute><WorkerProfile /></ProtectedRoute>}
            />

            <Route
              path="/user/dashboard"
              element={<RoleProtectedRoute allowedRoles={['user']}><UserDashboard /></RoleProtectedRoute>}
            />
            <Route
              path="/user/bookings"
              element={<RoleProtectedRoute allowedRoles={['user']}><UserBookings /></RoleProtectedRoute>}
            />
            <Route
              path="/user/bookings/:id"
              element={<RoleProtectedRoute allowedRoles={['user']}><BookingDetail /></RoleProtectedRoute>}
            />
            <Route
              path="/user/profile"
              element={<RoleProtectedRoute allowedRoles={['user']}><UserProfile /></RoleProtectedRoute>}
            />

            <Route
              path="/technician/dashboard"
              element={<RoleProtectedRoute allowedRoles={['technician']}><TechDashboard /></RoleProtectedRoute>}
            />
            <Route
              path="/technician/jobs"
              element={<RoleProtectedRoute allowedRoles={['technician']}><TechJobs /></RoleProtectedRoute>}
            />
            <Route
              path="/technician/jobs/:id"
              element={<RoleProtectedRoute allowedRoles={['technician']}><JobDetail /></RoleProtectedRoute>}
            />
            <Route
              path="/technician/earnings"
              element={<RoleProtectedRoute allowedRoles={['technician']}><TechEarnings /></RoleProtectedRoute>}
            />
            <Route
              path="/technician/profile"
              element={<RoleProtectedRoute allowedRoles={['technician']}><TechProfile /></RoleProtectedRoute>}
            />

            <Route
              path="/admin/dashboard"
              element={<RoleProtectedRoute allowedRoles={['admin']}><AdminDashboard /></RoleProtectedRoute>}
            />
            <Route
              path="/admin/users"
              element={<RoleProtectedRoute allowedRoles={['admin']}><AdminUsers /></RoleProtectedRoute>}
            />
            <Route
              path="/admin/technicians"
              element={<RoleProtectedRoute allowedRoles={['admin']}><AdminTechnicians /></RoleProtectedRoute>}
            />
            <Route
              path="/admin/bookings"
              element={<RoleProtectedRoute allowedRoles={['admin']}><AdminBookings /></RoleProtectedRoute>}
            />
            <Route
              path="/admin/categories"
              element={<RoleProtectedRoute allowedRoles={['admin']}><AdminCategories /></RoleProtectedRoute>}
            />
            <Route
              path="/admin/reports"
              element={<RoleProtectedRoute allowedRoles={['admin']}><AdminReports /></RoleProtectedRoute>}
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)
