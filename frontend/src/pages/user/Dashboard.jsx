import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuthContext from '../../context/useAuthContext'
import client from '../../api/client'

export default function Dashboard() {
  const { user } = useAuthContext()
  const [stats, setStats] = useState({ totalBookings: 0, activeGigs: 0, totalSpent: 0 })
  const [recentBookings, setRecentBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data } = await client.get('/user/bookings')
        const bookings = data.bookings || []
        setRecentBookings(bookings.slice(0, 3))
        
        const active = bookings.filter(b => ['pending', 'confirmed', 'in_progress'].includes(b.status)).length
        const total = bookings.reduce((sum, b) => sum + Number(b.quoted_price), 0)
        
        setStats({
          totalBookings: bookings.length,
          activeGigs: active,
          totalSpent: total
        })
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-sky-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <h1 className="text-4xl font-black tracking-tight text-slate-900">
            Welcome back, <span className="text-sky-600">{user?.first_name || 'Guest'}</span>!
          </h1>
          <p className="mt-2 text-lg text-slate-500">Here's what's happening with your projects today.</p>
        </header>

        {/* Stats Grid */}
        <div className="mb-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Active Gigs</p>
            <p className="mt-2 text-4xl font-black text-slate-900">{stats.activeGigs}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Total Bookings</p>
            <p className="mt-2 text-4xl font-black text-slate-900">{stats.totalBookings}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Total Investment</p>
            <p className="mt-2 text-4xl font-black text-slate-900">${stats.totalSpent.toFixed(2)}</p>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-3">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Recent Bookings</h2>
              <Link to="/user/bookings" className="text-sm font-bold text-sky-600 hover:underline">
                View all &rarr;
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 text-center">
                <p className="text-slate-500">No recent activity.</p>
                <Link to="/workers" className="mt-4 inline-block text-sm font-bold text-sky-600">
                  Hire your first worker &rarr;
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                    <div className="h-12 w-12 rounded-full bg-slate-100 overflow-hidden">
                      {booking.technician.avatar_url ? (
                        <img src={booking.technician.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-bold text-slate-300">
                          {booking.technician.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900">{booking.technician.name}</h4>
                      <p className="text-xs text-slate-500">{booking.category}</p>
                    </div>
                    <div className="text-right">
                       <span className={`text-xs font-bold uppercase tracking-tighter px-2 py-0.5 rounded-full ${
                         booking.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                       }`}>
                         {booking.status}
                       </span>
                       <p className="mt-1 text-sm font-medium text-slate-700">${Number(booking.quoted_price).toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions / Categories */}
          <div>
            <h2 className="mb-6 text-2xl font-bold text-slate-900">Quick Actions</h2>
            <div className="grid gap-4">
              <Link to="/workers" className="flex items-center gap-4 rounded-2xl bg-sky-600 p-4 font-bold text-white transition hover:bg-sky-700">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-xl">🔍</span>
                Find a Worker
              </Link>
              <Link to="/user/profile" className="flex items-center gap-4 rounded-2xl bg-slate-900 p-4 font-bold text-white transition hover:bg-slate-800">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-xl">👤</span>
                Complete Profile
              </Link>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h4 className="font-bold text-slate-900">Need help?</h4>
                <p className="mt-1 text-sm text-slate-500">Our support team is available 24/7 to assist with your bookings.</p>
                <button className="mt-4 text-sm font-bold text-sky-600">Contact Support &rarr;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
