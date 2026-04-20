import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../../api/client'

export default function ServiceList() {
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await client.get('/service_categories')
        setCategories(data.categories || [])
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchCategories()
  }, [])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-sky-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Choose a <span className="text-sky-600">Service</span>
          </h1>
          <p className="mt-4 text-lg text-slate-500">Find the best professional for your specific need.</p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length === 0 ? (
            <p className="col-span-full py-12 text-center text-slate-400">No services available at the moment.</p>
          ) : (
            categories.map((category) => (
              <Link
                key={category.id}
                to={`/workers?category=${encodeURIComponent(category.name)}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl"
              >
                <div>
                   <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-3xl transition group-hover:bg-sky-600 group-hover:text-white">
                      {category.icon_url || '🛠️'}
                   </div>
                   <h3 className="text-2xl font-bold text-slate-900">{category.name}</h3>
                   <p className="mt-3 text-slate-500 leading-relaxed">{category.description || 'Professional services tailored to your needs.'}</p>
                </div>
                
                <div className="mt-8 flex items-center font-bold text-sky-600">
                  Explore Workers
                  <span className="ml-2 transition-transform group-hover:translate-x-1">&rarr;</span>
                </div>
              </Link>
            ))
          )}
        </div>

        <div className="mt-20 rounded-[3rem] bg-slate-900 p-12 text-center text-white">
           <h2 className="text-3xl font-bold">Don't see what you're looking for?</h2>
           <p className="mt-4 text-slate-400">We are constantly adding new service categories to our platform.</p>
           <button className="mt-8 rounded-full bg-white px-8 py-3 font-bold text-slate-900 transition hover:bg-slate-100">
             Suggest a Service
           </button>
        </div>
      </div>
    </div>
  )
}
