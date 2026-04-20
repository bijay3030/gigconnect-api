import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../../api/client'

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await client.get('/user/bookings')
        setBookings(data.bookings || [])
      } catch (err) {
        setError('Failed to load bookings. Please try again.')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBookings()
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
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">My Gigs</h1>
          <Link
            to="/workers"
            className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            Find New Workers
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white py-12 text-center">
            <p className="text-slate-500">You haven't hired anyone yet.</p>
            <Link
              to="/workers"
              className="mt-4 inline-block text-sm font-bold text-sky-600 hover:underline"
            >
              Browse workers &rarr;
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-sky-200 hover:shadow-md md:flex-row md:items-center"
              >
                <div className="flex items-center gap-4 md:flex-1">
                  <div className="h-14 w-14 overflow-hidden rounded-full border border-slate-100 bg-slate-50">
                    {booking.technician.avatar_url ? (
                      <img
                        src={booking.technician.avatar_url}
                        alt={booking.technician.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-bold text-slate-300">
                        {booking.technician.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{booking.technician.name}</h3>
                    <p className="text-sm text-slate-500">{booking.category}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-sm md:flex-[2]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Date</p>
                    <p className="font-medium text-slate-700">
                      {new Date(booking.scheduled_at).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Price</p>
                    <p className="font-medium text-slate-700">${Number(booking.quoted_price).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status</p>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                        booking.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : booking.status === 'pending'
                          ? 'bg-amber-100 text-amber-700'
                          : booking.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div>
                  <Link
                    to={`/user/bookings/${booking.id}`}
                    className="inline-block rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    View Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
