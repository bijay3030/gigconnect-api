import useAuth from '../hooks/useAuth'
import AuthContextValue from './authContextValue'

export function AuthProvider({ children }) {
  const auth = useAuth()

  return <AuthContextValue.Provider value={auth}>{children}</AuthContextValue.Provider>
}
