import { useEffect, useState } from 'react'
import client from '../../api/client'

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const { data } = await client.get('/technician/bookings')
      setJobs(data.bookings || [])
    } catch (err) {
      setError('Failed to load jobs. Please try again.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateStatus = async (jobId, newStatus) => {
    try {
      await client.patch(`/technician/bookings/${jobId}`, { status: newStatus })
      fetchJobs() // Refresh list
    } catch (err) {
      alert('Failed to update status.')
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
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Jobs</h1>
          <p className="text-slate-500">Manage your upcoming gign and completed work.</p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {jobs.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white py-12 text-center">
            <p className="text-slate-500">No jobs assigned yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Left Section: Client Info */}
                  <div className="border-b border-slate-100 p-6 md:w-1/3 md:border-b-0 md:border-r">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 overflow-hidden rounded-full bg-slate-100">
                        {job.customer.avatar_url ? (
                          <img src={job.customer.avatar_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-bold text-slate-300">
                            {job.customer.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{job.customer.name}</h3>
                        <p className="text-sm text-slate-500">{job.customer.phone || 'No phone'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Middle Section: Job Details */}
                  <div className="flex-1 p-6">
                    <div className="mb-4 flex flex-wrap items-center gap-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 uppercase tracking-tight">
                        {job.category}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-tight ${
                          job.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : job.status === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <p className="mb-2 font-medium text-slate-800">
                      {new Date(job.scheduled_at).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-sm text-slate-600">{job.description || 'No additional description provided.'}</p>
                  </div>

                  {/* Right Section: Actions */}
                  <div className="bg-slate-50 p-6 md:w-1/4">
                    <div className="mb-4">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Earnings</p>
                      <p className="text-xl font-black text-slate-900">${job.quoted_price}</p>
                    </div>
                    <div className="space-y-2">
                       {job.status === 'pending' && (
                         <button
                           onClick={() => handleUpdateStatus(job.id, 'confirmed')}
                           className="w-full rounded-xl bg-sky-600 py-2 text-sm font-bold text-white transition hover:bg-sky-700"
                         >
                           Accept Job
                         </button>
                       )}
                       {job.status === 'confirmed' && (
                         <button
                           onClick={() => handleUpdateStatus(job.id, 'completed')}
                           className="w-full rounded-xl bg-emerald-600 py-2 text-sm font-bold text-white transition hover:bg-emerald-700"
                         >
                           Mark Completed
                         </button>
                       )}
                       <button className="w-full rounded-xl border border-slate-200 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-100">
                         View Details
                       </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
