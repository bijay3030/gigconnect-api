import { useMemo } from 'react'
import WorkerCard from './WorkerCard'

function WorkerCardSkeleton({ index }) {
  return (
    <div
      className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="h-14 w-14 rounded-full bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 rounded bg-slate-200" />
          <div className="h-3 w-24 rounded bg-slate-200" />
        </div>
      </div>

      <div className="mb-2 h-3 w-full rounded bg-slate-200" />
      <div className="mb-2 h-3 w-11/12 rounded bg-slate-200" />
      <div className="mb-4 h-3 w-9/12 rounded bg-slate-200" />

      <div className="mb-4 h-10 rounded-xl bg-slate-200" />

      <div className="mb-5 flex gap-2">
        <div className="h-6 w-16 rounded-full bg-slate-200" />
        <div className="h-6 w-20 rounded-full bg-slate-200" />
        <div className="h-6 w-14 rounded-full bg-slate-200" />
      </div>

      <div className="h-10 rounded-xl bg-slate-200" />
    </div>
  )
}

export default function WorkerGrid({
  workers,
  sortBy,
  currentPage,
  canGoPrev,
  canGoNext,
  onPrevPage,
  onNextPage,
  minHourlyRate,
  maxHourlyRate,
  onHire,
  isLoading,
  onResetFilters,
}) {
  const visibleWorkers = useMemo(() => {
    const rateFilteredWorkers = workers.filter(
      (worker) => worker.hourlyRate >= minHourlyRate && worker.hourlyRate <= maxHourlyRate
    )

    const sortedWorkers = [...rateFilteredWorkers]

    if (sortBy === 'top_rated') sortedWorkers.sort((a, b) => b.rating - a.rating)
    if (sortBy === 'lowest_rate') sortedWorkers.sort((a, b) => a.hourlyRate - b.hourlyRate)
    if (sortBy === 'highest_rate') sortedWorkers.sort((a, b) => b.hourlyRate - a.hourlyRate)
    if (sortBy === 'most_reviews') sortedWorkers.sort((a, b) => b.reviewCount - a.reviewCount)

    return sortedWorkers
  }, [workers, minHourlyRate, maxHourlyRate, sortBy])

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <WorkerCardSkeleton key={index} index={index} />
        ))}
      </div>
    )
  }

  if (visibleWorkers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-12 text-center">
        <p className="text-lg font-semibold text-slate-700">No workers match your current filter/search.</p>
        <p className="mt-2 text-sm text-slate-500">Try adjusting category or sorting options.</p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
        >
          Reset Filters
        </button>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrevPage}
            disabled={!canGoPrev}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm font-medium text-slate-600">Page {currentPage}</span>
          <button
            type="button"
            onClick={onNextPage}
            disabled={!canGoNext}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-3 2xl:grid-cols-4">
        {visibleWorkers.map((worker) => (
          <WorkerCard key={worker.id} worker={worker} onHire={onHire} />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPrevPage}
          disabled={!canGoPrev}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          Prev
        </button>
        <span className="text-sm font-medium text-slate-600">Page {currentPage}</span>
        <button
          type="button"
          onClick={onNextPage}
          disabled={!canGoNext}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  )
}
