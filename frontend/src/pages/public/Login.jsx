import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import client from '../../api/client'
import useAuthContext from '../../context/useAuthContext'

function extractToken(data) {
  return data?.token || data?.jwt || data?.access_token || data?.data?.token || data?.data?.access_token || ''
}

export default function Login() {
  const navigate = useNavigate()
  const { token, login } = useAuthContext()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (token) navigate('/workers')
  }, [navigate, token])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const { data } = await client.post('/sessions', { email, password })
      const token = extractToken(data)

      if (!token) throw new Error('Missing token in response')

      const nextUser = data?.user || data?.data?.user || { email }
      login(token, nextUser)

      navigate('/workers')
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Login failed. Please check your email and password.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Login</h1>
        <p className="mt-1 text-sm text-slate-600">Sign in to hire workers and manage bookings.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-sky-400"
              placeholder="you@example.com"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-sky-400"
              placeholder="••••••••"
            />
          </label>

          {errorMessage ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition enabled:bg-slate-900 enabled:hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-sky-700 hover:text-sky-800">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
