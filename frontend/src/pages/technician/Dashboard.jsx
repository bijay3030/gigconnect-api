import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuthContext from '../../context/useAuthContext'
import client from '../../api/client'

export default function Dashboard() {
  const { user } = useAuthContext()
  const [earnings, setEarnings] = useState({ total: 0, pending: 0, total_jobs: 0, completed_jobs: 0, avg_rating: 0 })
  const [isAvailable, setIsAvailable] = useState(true)
  const [recentJobs, setRecentJobs] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [earningsRes, jobsRes, availabilityRes] = await Promise.all([
          client.get('/technician/earnings'),
          client.get('/technician/bookings'),
          client.get('/technician/availability')
        ])
        
        setEarnings(earningsRes.data.earnings)
        setRecentJobs(jobsRes.data.bookings.slice(0, 3))
        setIsAvailable(availabilityRes.data.is_available)
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const toggleAvailability = async () => {
    try {
      const { data } = await client.patch('/technician/availability', { is_available: !isAvailable })
      setIsAvailable(data.is_available)
    } catch (err) {
      alert('Failed to update availability')
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">
              Worker <span className="text-emerald-600">Portal</span>
            </h1>
            <p className="mt-2 text-lg text-slate-500">Manage your gigs and earnings in one place.</p>
          </div>
          <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-3 shadow-sm">
            <span className="text-sm font-bold text-slate-700">Availability</span>
            <button
              onClick={toggleAvailability}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                isAvailable ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isAvailable ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-xs font-bold uppercase tracking-widest ${isAvailable ? 'text-emerald-600' : 'text-slate-400'}`}>
              {isAvailable ? 'Online' : 'Offline'}
            </span>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Total Revenue</p>
            <p className="mt-2 text-3xl font-black text-slate-900">${Number(earnings.total).toFixed(2)}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Pending</p>
            <p className="mt-2 text-3xl font-black text-sky-600">${Number(earnings.pending).toFixed(2)}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Completed Jobs</p>
            <p className="mt-2 text-3xl font-black text-slate-900">{earnings.completed_jobs}</p>
          </div>
          <div className="rounded-3xl border border-emerald-50 bg-emerald-50/30 p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600/60">Rating</p>
            <p className="mt-2 text-3xl font-black text-emerald-600">{Number(earnings.avg_rating || 5.0).toFixed(1)} ★</p>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Incoming Gigs</h2>
              <Link to="/technician/jobs" className="text-sm font-bold text-emerald-600 hover:underline">
                Manage all jobs &rarr;
              </Link>
            </div>

            {recentJobs.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 text-center">
                <p className="text-slate-500">No active job requests.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentJobs.map((job) => (
                  <div key={job.id} className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-emerald-200">
                    <div className="h-12 w-12 rounded-full bg-slate-100 overflow-hidden">
                      {job.customer.avatar_url ? (
                        <img src={job.customer.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-bold text-slate-300 text-lg">
                          {job.customer.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900">{job.customer.name}</h4>
                      <p className="text-xs text-slate-500">{new Date(job.scheduled_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                       <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                         job.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'
                       }`}>
                         {job.status}
                       </span>
                       <p className="mt-1 text-sm font-bold text-slate-900">${job.quoted_price}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
             <h2 className="mb-6 text-2xl font-bold text-slate-900">Quick Links</h2>
             <div className="space-y-4">
                <Link to="/technician/earnings" className="block rounded-2xl border border-slate-200 p-5 transition hover:bg-slate-50">
                  <h4 className="font-bold text-slate-900">Earnings Report</h4>
                  <p className="mt-1 text-sm text-slate-500">View detailed breakdown of your payouts.</p>
                </Link>
                <Link to="/technician/profile" className="block rounded-2xl border border-slate-200 p-5 transition hover:bg-slate-50">
                  <h4 className="font-bold text-slate-900">Edit Profile</h4>
                  <p className="mt-1 text-sm text-slate-500">Update your bio, rate, and services.</p>
                </Link>
                <div className="rounded-3xl bg-slate-900 p-8 text-white">
                   <h3 className="text-xl font-bold">Pro Tip</h3>
                   <p className="mt-3 text-slate-400 text-sm leading-relaxed">
                     Workers with completed profiles and fast response times earn 3x more on average.
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
