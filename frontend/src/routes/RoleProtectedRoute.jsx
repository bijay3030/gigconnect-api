import { Navigate } from 'react-router-dom'
import useAuthContext from '../context/useAuthContext'

export default function RoleProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuthContext()
  if (!user) return <Navigate to="/auth" replace />
  if (!allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />
  return children
}
