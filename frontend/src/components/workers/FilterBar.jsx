export default function FilterBar({
  categories,
  selectedCategory,
  sortBy,
  searchQuery,
  minHourlyRate,
  maxHourlyRate,
  absoluteMinRate,
  absoluteMaxRate,
  onCategoryChange,
  onSortChange,
  onSearchChange,
  onMinRateChange,
  onMaxRateChange,
}) {
  const handleMinRateChange = (value) => {
    const nextMinRate = Number(value)
    onMinRateChange(Math.min(nextMinRate, maxHourlyRate))
  }

  const handleMaxRateChange = (value) => {
    const nextMaxRate = Number(value)
    onMaxRateChange(Math.max(nextMaxRate, minHourlyRate))
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        <label className="flex flex-col gap-2 text-left md:col-span-3 lg:col-span-1">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Search Name</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search workers by name"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none ring-0 transition focus:border-sky-400"
          />
        </label>

        <label className="flex flex-col gap-2 text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Category</span>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none ring-0 transition focus:border-sky-400"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Sort By</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none ring-0 transition focus:border-sky-400"
          >
            <option value="top_rated">Top rated</option>
            <option value="lowest_rate">Lowest rate</option>
            <option value="highest_rate">Highest rate</option>
            <option value="most_reviews">Most reviews</option>
          </select>
        </label>

        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left md:col-span-3 lg:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Hourly Rate</span>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {`$${minHourlyRate} – $${maxHourlyRate}/hr`}
          </p>

          <div className="mt-2 space-y-2">
            <input
              type="range"
              min={absoluteMinRate}
              max={absoluteMaxRate}
              value={minHourlyRate}
              onChange={(e) => handleMinRateChange(e.target.value)}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
            />
            <input
              type="range"
              min={absoluteMinRate}
              max={absoluteMaxRate}
              value={maxHourlyRate}
              onChange={(e) => handleMaxRateChange(e.target.value)}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
