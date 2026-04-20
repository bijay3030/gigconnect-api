import { Navigate, useLocation } from 'react-router-dom'
import useAuthContext from '../context/useAuthContext'

export default function ProtectedRoute({ children }) {
  const { token } = useAuthContext()
  const location = useLocation()

  if (!token) {
    const from = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to="/auth" replace state={{ from }} />
  }

  return children
}
