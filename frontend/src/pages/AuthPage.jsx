import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { useLocation, useNavigate } from 'react-router-dom'
import client from '../api/client'
import useAuthContext from '../context/useAuthContext'

export default function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { login } = useAuthContext()
  const [activeTab, setActiveTab] = useState('login')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleGoogleSuccess = async (credentialResponse) => {
    const credential = credentialResponse?.credential
    if (!credential || isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const { data } = await client.post('/auth/google', { token: credential })
      const authToken = data?.authToken
      const user = data?.user

      if (!authToken) throw new Error('Missing auth token')

      login(authToken, user || null)

      const from = typeof location.state?.from === 'string' ? location.state.from : '/workers'
      const displayName = user?.name || user?.firstName || user?.email || 'there'

      navigate(from, {
        replace: true,
        state: { welcomeToast: `Welcome, ${displayName}` },
      })
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Google authentication failed. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-center text-2xl font-black tracking-tight text-slate-900">Welcome</h1>
        <p className="mt-1 text-center text-sm text-slate-600">Continue with Google</p>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('signup')}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'signup'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Sign up
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-center text-sm font-semibold text-slate-800">
            {activeTab === 'login' ? 'Login with Google' : 'Create account with Google'}
          </h2>

          <div className="mt-4 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setErrorMessage('Google sign-in failed. Please try again.')}
              click_listener={() => setErrorMessage('')}
              text={activeTab === 'login' ? 'signin_with' : 'signup_with'}
              shape="pill"
            />
          </div>

          {errorMessage ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {errorMessage}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
