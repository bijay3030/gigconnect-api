import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import HireModal from '../../components/workers/HireModal'
import { mockWorkers } from '../../components/workers/mockWorkers'
import client from '../../api/client'
import useAuthContext from '../../context/useAuthContext'

function normalizeWorker(rawWorker) {
  const skills = Array.isArray(rawWorker?.skills)
    ? rawWorker.skills
        .map((skill) => (typeof skill === 'string' ? skill : skill?.name || ''))
        .filter(Boolean)
    : ['General Service']

  return {
    id: rawWorker?.id ?? 'worker-profile',
    name: rawWorker?.name || rawWorker?.full_name || 'Unnamed Worker',
    avatar: rawWorker?.avatar || rawWorker?.avatar_url || 'https://i.pravatar.cc/240?img=11',
    category: rawWorker?.category || rawWorker?.service_category?.name || rawWorker?.service_category || 'General',
    hourlyRate: Number(rawWorker?.hourlyRate ?? rawWorker?.hourly_rate ?? 0),
    rating: Number(rawWorker?.rating ?? rawWorker?.avg_rating ?? 0),
    reviewCount: Number(rawWorker?.reviewCount ?? rawWorker?.review_count ?? 0),
    bio: rawWorker?.bio || rawWorker?.about || 'Experienced professional ready to help.',
    fullBio: rawWorker?.fullBio || rawWorker?.full_bio || rawWorker?.bio || rawWorker?.about || '',
    skills: skills.length ? skills : ['General Service'],
  }
}

function mockReviews(workerName) {
  return [
    {
      id: 1,
      author: 'Riya M.',
      rating: 5,
      comment: `${workerName} was punctual, clear in communication, and delivered excellent work quality.`,
    },
    {
      id: 2,
      author: 'Suman K.',
      rating: 4,
      comment: 'Great attention to detail and clean finish. Would hire again for similar tasks.',
    },
    {
      id: 3,
      author: 'Alex T.',
      rating: 5,
      comment: 'Professional service with fair pricing and very smooth coordination.',
    },
  ]
}

function Stars({ rating }) {
  const rounded = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)))
  return (
    <div className="flex items-center gap-1 text-amber-500" aria-label={`${rounded} star rating`}>
      {Array.from({ length: 5 }).map((_, idx) => (
        <span key={idx}>{idx < rounded ? '★' : '☆'}</span>
      ))}
    </div>
  )
}

export default function WorkerProfile() {
  const location = useLocation()
  const navigate = useNavigate()
  const { id } = useParams()
  const { token } = useAuthContext()
  const isLoggedIn = Boolean(token)
  const [worker, setWorker] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorToast, setErrorToast] = useState('')
  const [welcomeToast, setWelcomeToast] = useState('')
  const [isHireOpen, setIsHireOpen] = useState(false)

  useEffect(() => {
    let didCancel = false

    const fetchWorker = async () => {
      setIsLoading(true)
      try {
        const { data } = await client.get(`/workers/${id}`)
        const payload = data?.worker || data?.data || data
        if (!payload || Array.isArray(payload)) throw new Error('Invalid worker response')
        if (didCancel) return
        setWorker(normalizeWorker(payload))
      } catch {
        if (didCancel) return
        const fallbackWorker = mockWorkers.find((item) => String(item.id) === String(id))
        if (fallbackWorker) {
          setWorker(fallbackWorker)
          setErrorToast('Could not load worker profile. Showing fallback data.')
        } else {
          setWorker(null)
          setErrorToast('Could not load worker profile.')
        }
      } finally {
        if (!didCancel) setIsLoading(false)
      }
    }

    fetchWorker()
    return () => {
      didCancel = true
    }
  }, [id])

  useEffect(() => {
    if (!errorToast) return undefined
    const timer = setTimeout(() => setErrorToast(''), 4000)
    return () => clearTimeout(timer)
  }, [errorToast])

  useEffect(() => {
    const toastMessage = location.state?.welcomeToast
    if (!toastMessage) return

    setWelcomeToast(toastMessage)
    navigate(`${location.pathname}${location.search}${location.hash}`, { replace: true, state: null })
  }, [location.hash, location.pathname, location.search, location.state, navigate])

  useEffect(() => {
    if (!welcomeToast) return undefined

    const timer = setTimeout(() => setWelcomeToast(''), 2000)
    return () => clearTimeout(timer)
  }, [welcomeToast])

  const reviews = useMemo(() => mockReviews(worker?.name || 'Worker'), [worker?.name])

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 py-6 md:px-8">
        <div className="mx-auto max-w-4xl animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="mt-6 h-24 w-full rounded bg-slate-200" />
          <div className="mt-4 h-24 w-full rounded bg-slate-200" />
        </div>
      </div>
    )
  }

  if (!worker) {
    return (
      <div className="min-h-screen px-4 py-6 md:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Worker not found</h1>
          <Link
            to="/workers"
            className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Workers
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Link to="/workers" className="text-sm font-semibold text-sky-700 hover:text-sky-800">
            ← Back to Workers
          </Link>

          <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <img src={worker.avatar} alt={worker.name} className="h-20 w-20 rounded-full object-cover" />
              <div>
                <h1 className="text-3xl font-black tracking-tight text-slate-900">{worker.name}</h1>
                <p className="text-sm font-semibold text-sky-700">{worker.category}</p>
                <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                  <Stars rating={worker.rating} />
                  <span>({worker.reviewCount} reviews)</span>
                </div>
              </div>
            </div>

            <div className="text-left md:text-right">
              <p className="text-sm text-slate-500">Hourly Rate</p>
              <p className="text-2xl font-bold text-slate-900">${worker.hourlyRate}/hr</p>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => setIsHireOpen(true)}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              Hire
            </button>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Full Bio</h2>
          <p className="mt-3 leading-7 text-slate-700">{worker.fullBio || worker.bio}</p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Skills</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {worker.skills.map((skill) => (
              <li key={skill} className="rounded-full bg-sky-50 px-3 py-1.5 text-sm font-medium text-sky-700">
                {skill}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Reviews</h2>
          <div className="mt-4 space-y-4">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">{review.author}</p>
                  <Stars rating={review.rating} />
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">{review.comment}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <HireModal
        worker={worker}
        isOpen={isHireOpen}
        onClose={() => setIsHireOpen(false)}
        isLoggedIn={isLoggedIn}
      />

      {errorToast ? (
        <div className="fixed right-4 top-4 z-50 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 shadow-lg">
          {errorToast}
        </div>
      ) : null}

      {welcomeToast ? (
        <div className="fixed right-4 top-4 z-50 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 shadow-lg">
          {welcomeToast}
        </div>
      ) : null}
    </div>
  )
}
