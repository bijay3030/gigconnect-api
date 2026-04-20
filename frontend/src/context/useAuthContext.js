import { useContext } from 'react'
import AuthContextValue from './authContextValue'

export default function useAuthContext() {
  const context = useContext(AuthContextValue)

  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }

  return context
}
