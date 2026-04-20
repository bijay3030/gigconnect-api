import { useEffect, useMemo, useState } from 'react'
import client from '../../api/client'

export default function HireModal({ worker, isOpen, onClose, isLoggedIn }) {
  const [date, setDate] = useState('')
  const [hours, setHours] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const normalizedHours = Math.max(1, Math.min(40, Number(hours) || 1))

  const totalCost = useMemo(() => {
    if (!worker) return 0
    return normalizedHours * worker.hourlyRate
  }, [normalizedHours, worker])

  useEffect(() => {
    if (!isOpen) return
    setDate('')
    setHours(1)
    setIsSubmitting(false)
    setSubmitError('')
    setIsSuccess(false)
  }, [isOpen, worker?.id])

  const handleConfirmHire = async () => {
    if (!worker || !date) return

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const response = await client.post('/bookings', {
        workerId: worker.id,
        date,
        hours: normalizedHours,
      })

      if (response.status >= 200 && response.status < 300) {
        setIsSuccess(true)
        return
      }

      setSubmitError('Could not complete booking. Please try again.')
    } catch (error) {
      setSubmitError(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Could not complete booking. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen || !worker) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={worker.avatar} alt={worker.name} className="h-14 w-14 rounded-full object-cover" />
            <div>
              <h3 className="text-xl font-bold text-slate-900">Hire {worker.name}</h3>
              <p className="text-sm text-slate-600">{worker.category} · ${worker.hourlyRate}/hr</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-600">{worker.bio}</p>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-slate-700">
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-sky-400"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-700">
            Hours
            <input
              type="number"
              min="1"
              max="40"
              step="1"
              value={hours}
              onChange={(e) => {
                const nextValue = Number(e.target.value)
                if (Number.isNaN(nextValue)) {
                  setHours(1)
                  return
                }
                setHours(Math.max(1, Math.min(40, nextValue)))
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-sky-400"
            />
          </label>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Booking Summary</p>
          <p className="mt-2">Date: <span className="font-medium">{date || 'Not selected'}</span></p>
          <p>Hours: <span className="font-medium">{normalizedHours}</span></p>
          <p>Rate: <span className="font-medium">${worker.hourlyRate}/hr</span></p>
          <p className="mt-1">
            Estimated Total: <span className="font-bold text-slate-900">${totalCost.toFixed(2)}</span>
          </p>
        </div>

        {isSuccess ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
            Booking created successfully.
          </div>
        ) : null}

        {submitError ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
            {submitError}
          </div>
        ) : null}

        <div title={!isLoggedIn ? 'Login to hire' : ''} className="mt-5">
          <button
            type="button"
            onClick={handleConfirmHire}
            disabled={!isLoggedIn || isSubmitting || isSuccess || !date}
            className="w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition enabled:bg-emerald-600 enabled:hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSubmitting ? 'Confirming...' : isSuccess ? 'Confirmed' : 'Confirm Hire'}
          </button>
        </div>
      </div>
    </div>
  )
}
