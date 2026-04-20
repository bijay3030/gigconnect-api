import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import FilterBar from '../../components/workers/FilterBar'
import WorkerGrid from '../../components/workers/WorkerGrid'
import HireModal from '../../components/workers/HireModal'
import { mockWorkers } from '../../components/workers/mockWorkers'
import useAuthContext from '../../context/useAuthContext'
import client from '../../api/client'

const WORKERS_PER_PAGE = 12

function getHourlyRateBounds(workers) {
  if (!workers.length) return { min: 0, max: 0 }

  const rates = workers.map((worker) => worker.hourlyRate)
  return {
    min: Math.min(...rates),
    max: Math.max(...rates),
  }
}

const mockHourlyRateBounds = getHourlyRateBounds(mockWorkers)

function extractWorkersPayload(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.workers)) return data.workers
  if (Array.isArray(data?.data)) return data.data
  return null
}

function extractHasNextPage(data, workers, currentPage, perPage) {
  const pagination = data?.pagination || data?.meta || {}
  const normalizedCurrentPage = Number(pagination.current_page ?? pagination.page ?? currentPage)
  const totalPages = Number(pagination.total_pages ?? pagination.last_page ?? 0)
  const nextPage = Number(pagination.next_page ?? 0)
  const explicitHasNext = pagination.has_next ?? pagination.has_next_page

  if (typeof explicitHasNext === 'boolean') return explicitHasNext
  if (Number.isFinite(nextPage) && nextPage > 0) return true
  if (Number.isFinite(totalPages) && totalPages > 0) return normalizedCurrentPage < totalPages

  return workers.length === perPage
}

function filterFallbackWorkers(workers, selectedCategory, searchQuery) {
  const categoryFiltered = selectedCategory === 'all'
    ? workers
    : workers.filter((worker) => worker.category === selectedCategory)

  const normalizedSearch = searchQuery.trim().toLowerCase()

  if (!normalizedSearch) return categoryFiltered

  return categoryFiltered.filter((worker) => worker.name.toLowerCase().includes(normalizedSearch))
}

function normalizeWorker(rawWorker, index) {
  const skills = Array.isArray(rawWorker?.skills)
    ? rawWorker.skills
        .map((skill) => (typeof skill === 'string' ? skill : skill?.name || ''))
        .filter(Boolean)
    : ['General Service']

  return {
    id: rawWorker?.id ?? `api-worker-${index}`,
    name: rawWorker?.name || rawWorker?.full_name || 'Unnamed Worker',
    avatar: rawWorker?.avatar || rawWorker?.avatar_url || `https://i.pravatar.cc/240?img=${(index % 70) + 1}`,
    category: rawWorker?.category || rawWorker?.service_category?.name || rawWorker?.service_category || 'General',
    hourlyRate: Number(rawWorker?.hourlyRate ?? rawWorker?.hourly_rate ?? 0),
    rating: Number(rawWorker?.rating ?? rawWorker?.avg_rating ?? 0),
    reviewCount: Number(rawWorker?.reviewCount ?? rawWorker?.review_count ?? 0),
    bio: rawWorker?.bio || rawWorker?.about || 'Experienced professional ready to help.',
    skills: skills.length ? skills : ['General Service'],
  }
}

export default function Workers() {
  const location = useLocation()
  const navigate = useNavigate()
  const { token, user, logout } = useAuthContext()
  const isLoggedIn = Boolean(token)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const [workersData, setWorkersData] = useState(mockWorkers)
  const queryParams = new URLSearchParams(location.search)
  const initialCategory = queryParams.get('category') || 'all'
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [sortBy, setSortBy] = useState('top_rated')
  const [selectedWorker, setSelectedWorker] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('')
  const [minHourlyRate, setMinHourlyRate] = useState(mockHourlyRateBounds.min)
  const [maxHourlyRate, setMaxHourlyRate] = useState(mockHourlyRateBounds.max)
  const [errorToast, setErrorToast] = useState('')
  const [welcomeToast, setWelcomeToast] = useState('')

  const hourlyRateBounds = useMemo(() => getHourlyRateBounds(workersData), [workersData])

  useEffect(() => {
    let didCancel = false

    const fetchWorkers = async () => {
      setIsLoading(true)

      try {
        const { data } = await client.get('/workers', {
          params: {
            page: currentPage,
            per_page: WORKERS_PER_PAGE,
            sort: sortBy,
            ...(selectedCategory !== 'all' ? { category: selectedCategory } : {}),
            ...(debouncedSearchQuery ? { search: debouncedSearchQuery } : {}),
          },
        })
        const payload = extractWorkersPayload(data)

        if (!payload) throw new Error('Invalid workers response')

        const normalizedWorkers = payload.map(normalizeWorker)
        if (didCancel) return

        setWorkersData(normalizedWorkers)
        setHasNextPage(extractHasNextPage(data, normalizedWorkers, currentPage, WORKERS_PER_PAGE))

        const bounds = getHourlyRateBounds(normalizedWorkers)
        setMinHourlyRate(bounds.min)
        setMaxHourlyRate(bounds.max)
      } catch {
        if (didCancel) return

        const fallbackFilteredWorkers = filterFallbackWorkers(
          mockWorkers,
          selectedCategory,
          debouncedSearchQuery
        )
        const startIndex = (currentPage - 1) * WORKERS_PER_PAGE
        const fallbackWorkers = fallbackFilteredWorkers.slice(startIndex, startIndex + WORKERS_PER_PAGE)

        setWorkersData(fallbackWorkers)
        setHasNextPage(startIndex + WORKERS_PER_PAGE < fallbackFilteredWorkers.length)

        const bounds = getHourlyRateBounds(fallbackWorkers)
        setMinHourlyRate(bounds.min)
        setMaxHourlyRate(bounds.max)
        setErrorToast('Could not load workers. Showing fallback data.')
      } finally {
        if (!didCancel) setIsLoading(false)
      }
    }

    fetchWorkers()

    return () => {
      didCancel = true
    }
  }, [currentPage, selectedCategory, sortBy, debouncedSearchQuery])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery.trim().toLowerCase()), 400)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const [categories, setCategories] = useState([])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await client.get('/service_categories')
        setCategories(data.categories || [])
      } catch (err) {
        console.error('Failed to load categories', err)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    if (selectedCategory !== 'all' && !categories.includes(selectedCategory)) {
      setSelectedCategory('all')
    }
  }, [categories, selectedCategory])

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

  useEffect(() => {
    if (!isUserMenuOpen) return undefined

    const handleOutsideClick = (event) => {
      if (!userMenuRef.current?.contains(event.target)) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [isUserMenuOpen])

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setSortBy('top_rated')
    setCurrentPage(1)
    setSearchQuery('')
    setDebouncedSearchQuery('')
    setMinHourlyRate(hourlyRateBounds.min)
    setMaxHourlyRate(hourlyRateBounds.max)
  }

  const handleCategoryChange = (category) => {
    setCurrentPage(1)
    setSelectedCategory(category)
  }

  const handleSortChange = (nextSort) => {
    setCurrentPage(1)
    setSortBy(nextSort)
  }

  const handleSearchChange = (value) => {
    setCurrentPage(1)
    setSearchQuery(value)
  }

  const handleLogout = () => {
    setIsUserMenuOpen(false)
    logout()
    navigate('/auth')
  }

  const userName = user?.name || user?.full_name || user?.email || 'Account'
  const userAvatar = user?.avatar || user?.avatar_url || null

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
          <nav className="flex items-center justify-between">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">Find Workers</h1>
            <div className="flex items-center gap-2">
              {isLoggedIn ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen((open) => !open)}
                    className="flex items-center gap-2 rounded-xl border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
                  >
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt={userName}
                        className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
                        {userName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="max-w-24 truncate">{userName}</span>
                  </button>

                  {isUserMenuOpen ? (
                    <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                      <Link
                        to="/user/bookings"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        My bookings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                      >
                        Sign out
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
                >
                  Sign in
                </Link>
              )}
              <Link
                to="/workers"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Find Workers
              </Link>
            </div>
          </nav>
        </header>

        <div className="mb-6">
          <FilterBar
            categories={categories}
            selectedCategory={selectedCategory}
            sortBy={sortBy}
            searchQuery={searchQuery}
            minHourlyRate={minHourlyRate}
            maxHourlyRate={maxHourlyRate}
            absoluteMinRate={hourlyRateBounds.min}
            absoluteMaxRate={hourlyRateBounds.max}
            onCategoryChange={handleCategoryChange}
            onSortChange={handleSortChange}
            onSearchChange={handleSearchChange}
            onMinRateChange={setMinHourlyRate}
            onMaxRateChange={setMaxHourlyRate}
          />
        </div>

        <WorkerGrid
          workers={workersData}
          sortBy={sortBy}
          currentPage={currentPage}
          canGoPrev={currentPage > 1}
          canGoNext={hasNextPage}
          onPrevPage={() => setCurrentPage((previous) => Math.max(1, previous - 1))}
          onNextPage={() => setCurrentPage((previous) => previous + 1)}
          minHourlyRate={minHourlyRate}
          maxHourlyRate={maxHourlyRate}
          onHire={setSelectedWorker}
          isLoading={isLoading}
          onResetFilters={handleResetFilters}
        />
      </div>

      <HireModal
        worker={selectedWorker}
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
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
