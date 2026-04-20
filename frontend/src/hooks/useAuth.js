import { useCallback, useEffect, useState } from 'react'

const AUTH_STATE_CHANGE_EVENT = 'auth-state-change'

function getInitialAuthState() {
  const token = localStorage.getItem('token')
  const rawUser = localStorage.getItem('user')

  if (!rawUser) return { token, user: null }

  try {
    return { token, user: JSON.parse(rawUser) }
  } catch {
    return { token, user: null }
  }
}

export default function useAuth() {
  const [authState, setAuthState] = useState(getInitialAuthState)

  const syncAuthState = useCallback(() => {
    setAuthState(getInitialAuthState())
  }, [])

  useEffect(() => {
    window.addEventListener('storage', syncAuthState)
    window.addEventListener('focus', syncAuthState)
    window.addEventListener(AUTH_STATE_CHANGE_EVENT, syncAuthState)

    return () => {
      window.removeEventListener('storage', syncAuthState)
      window.removeEventListener('focus', syncAuthState)
      window.removeEventListener(AUTH_STATE_CHANGE_EVENT, syncAuthState)
    }
  }, [syncAuthState])

  const login = useCallback((token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setAuthState({ token, user })
    window.dispatchEvent(new Event(AUTH_STATE_CHANGE_EVENT))
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setAuthState({ token: null, user: null })
    window.dispatchEvent(new Event(AUTH_STATE_CHANGE_EVENT))
  }, [])

  return {
    user: authState.user,
    token: authState.token,
    login,
    logout,
  }
}
