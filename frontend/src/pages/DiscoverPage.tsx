import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Sparkles } from 'lucide-react'
import { fetchCategories, fetchDramas } from '../api/drama'
import { resolveMediaUrl, type Drama } from '../types'

export function DiscoverPage() {
  const [categories, setCategories] = useState<string[]>(['全部'])
  const [activeCategory, setActiveCategory] = useState('全部')
  const [dramas, setDramas] = useState<Drama[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {
        // 忽略分类接口失败，保留默认“全部”
      })
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchDramas({ category: activeCategory })
      .then((res) => {
        if (!cancelled) setDramas(res.data)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || '加载短剧列表失败')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeCategory])

  return (
    <div className="mx-auto max-w-md px-4 pb-20 pt-5">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">ShortVerse AI</h1>
          <p className="text-xs text-neutral-400">海外竖屏短剧 · AI 本地化体验</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          MVP 骨架
        </span>
      </header>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              activeCategory === cat
                ? 'bg-rose-500 text-white'
                : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && <div className="py-12 text-center text-sm text-neutral-400">正在加载短剧...</div>}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}（请确认后端已启动，且 PostgreSQL 已执行 init.sql 与 seed.sql）
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 gap-3">
          {dramas.map((drama) => (
            <Link
              key={drama.id}
              to={`/play/${drama.id}`}
              className="group overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/5 transition hover:ring-rose-500/50"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-800">
                <img
                  src={resolveMediaUrl(drama.coverUrl)}
                  alt={drama.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-black/10 to-transparent p-2.5">
                  <span className="inline-flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white/90">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    {drama.totalEpisodes} 集
                  </span>
                </div>
              </div>
              <div className="p-2.5">
                <h2 className="line-clamp-1 text-sm font-semibold text-white">{drama.title}</h2>
                <p className="mt-1 line-clamp-1 text-[11px] text-neutral-400">{drama.tags}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
