import { Link } from 'react-router-dom'
import useAuthContext from '../../context/useAuthContext'

function StarRating({ rating }) {
  const normalized = Math.max(0, Math.min(5, Number(rating) || 0))
  const stars = Array.from({ length: 5 }, (_, index) => {
    const fill = Math.max(0, Math.min(1, normalized - index))
    return Math.round(fill * 100)
  })

  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${normalized} out of 5`}>
      {stars.map((fill, index) => (
        <span
          key={index}
          className="text-base leading-none"
          style={{
            backgroundImage: `linear-gradient(90deg, #f59e0b ${fill}%, #cbd5e1 ${fill}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </div>
  )
}

export default function WorkerCard({ worker, onHire }) {
  const { token } = useAuthContext()
  const isLoggedIn = Boolean(token)

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-4 flex items-center gap-3">
        <img
          src={worker.avatar}
          alt={worker.name}
          className="h-14 w-14 rounded-full border-2 border-sky-100 object-cover"
        />
        <div className="text-left">
          <h3 className="text-base font-semibold text-slate-900">{worker.name}</h3>
          <p className="text-sm font-medium text-sky-700">{worker.category}</p>
        </div>
      </div>

      <p className="mb-4 flex-1 text-left text-sm text-slate-600">{worker.bio}</p>

      <div className="mb-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
        <span className="font-medium text-slate-700">${worker.hourlyRate}/hr</span>
        <div className="flex items-center gap-2">
          <StarRating rating={worker.rating} />
          <span className="text-slate-600">({worker.reviewCount})</span>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {worker.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <Link
          to={`/workers/${worker.id}`}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:border-slate-400"
        >
          View Profile
        </Link>
        <div title={!isLoggedIn ? 'Login to hire' : ''}>
          <button
            type="button"
            onClick={() => onHire(worker)}
            disabled={!isLoggedIn}
            className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition enabled:bg-slate-900 enabled:hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Hire
          </button>
        </div>
      </div>
    </article>
  )
}
