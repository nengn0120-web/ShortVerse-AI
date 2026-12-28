import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck2, Coins, Play, Search, Sparkles, X } from 'lucide-react'
import { aiSearchDramas } from '../api/ai'
import { fetchWatchHistory } from '../api/auth'
import { fetchCategories, fetchDramas } from '../api/drama'
import { CheckInModal } from '../components/CheckInModal'
import { DramaCard } from '../components/DramaCard'
import { useAuthStore } from '../stores/useAuthStore'
import {
  resolveMediaUrl,
  type AiSearchItem,
  type Drama,
  type WatchHistoryItem,
} from '../types'

const QUICK_PROMPTS = ['节奏快 女主清醒 复仇', '甜宠 闪婚 强反转', '悬疑 豪门 商战']

export function DiscoverPage() {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const openAuthModal = useAuthStore((s) => s.openAuthModal)

  const [categories, setCategories] = useState<string[]>(['全部'])
  const [activeCategory, setActiveCategory] = useState('全部')
  const [dramas, setDramas] = useState<Drama[]>([])
  const [latestWatch, setLatestWatch] = useState<WatchHistoryItem | null>(null)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [aiMode, setAiMode] = useState<string | null>(null)
  const [aiItems, setAiItems] = useState<AiSearchItem[] | null>(null)

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!token) {
      setLatestWatch(null)
      return
    }
    let cancelled = false
    fetchWatchHistory()
      .then((res) => {
        if (!cancelled) setLatestWatch(res.data[0] ?? null)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [token])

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

  const clearAiSearch = () => {
    setSearchInput('')
    setAiItems(null)
    setAiMode(null)
    setAiError(null)
  }

  const runAiSearch = async (queryText: string) => {
    const trimmed = queryText.trim()
    if (!trimmed) {
      clearAiSearch()
      return
    }
    setAiLoading(true)
    setAiError(null)
    try {
      const res = await aiSearchDramas(trimmed)
      setAiMode(res.data.mode)
      setAiItems(res.data.items)
    } catch (err) {
      setAiError((err as Error).message || 'AI 搜剧失败，请稍后重试')
    } finally {
      setAiLoading(false)
    }
  }

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault()
    void runAiSearch(searchInput)
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-5">
      <header className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">ShortVerse AI</h1>
          <p className="text-xs text-neutral-400">海外竖屏短剧 · AI 搜剧与多语字幕</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCheckInOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            签到
          </button>
          {user ? (
            <Link
              to="/my"
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/20"
            >
              <Coins className="h-3.5 w-3.5" />
              {user.coinBalance}
            </Link>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-600"
            >
              登录
            </button>
          )}
        </div>
      </header>

      <form onSubmit={handleSearchSubmit} className="mb-2.5 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="AI 语义搜剧：如“女主清醒 复仇强反转”"
            className="w-full rounded-xl border border-white/10 bg-neutral-900 py-2.5 pl-9 pr-8 text-xs text-white placeholder-neutral-500 outline-none focus:border-rose-500"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearAiSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              aria-label="清空搜索"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={aiLoading}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {aiLoading ? '搜索中' : 'AI搜剧'}
        </button>
      </form>

      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              setSearchInput(prompt)
              void runAiSearch(prompt)
            }}
            className="shrink-0 rounded-full border border-white/10 bg-neutral-900/90 px-2.5 py-1 text-[11px] text-neutral-300 hover:border-rose-500/50 hover:text-white"
          >
            ✨ {prompt}
          </button>
        ))}
      </div>

      {latestWatch && aiItems === null && (
        <Link
          to={`/play/${latestWatch.dramaId}?ep=${latestWatch.episodeNo}`}
          className="mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-neutral-900/90 p-2.5 transition hover:border-rose-500/40"
        >
          <img
            src={resolveMediaUrl(latestWatch.coverUrl)}
            alt={latestWatch.dramaTitle}
            className="h-12 w-9 shrink-0 rounded-lg bg-neutral-800 object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-medium text-amber-300">继续观看</div>
            <div className="truncate text-xs font-semibold text-white">{latestWatch.dramaTitle}</div>
            <div className="truncate text-[11px] text-neutral-400">
              上次看到第 {latestWatch.episodeNo} 集 · {latestWatch.progressSec}s
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500 px-3 py-1 text-[11px] font-semibold text-white">
            <Play className="h-3 w-3 fill-current" />
            续播
          </span>
        </Link>
      )}

      {aiError && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {aiError}
        </div>
      )}

      {aiItems !== null ? (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-300">
              <Sparkles className="h-3 w-3" />
              {aiMode === 'llm_rerank' ? 'AI 语义精选推荐' : '关键词匹配推荐'}（{aiItems.length} 部）
            </span>
            <button type="button" onClick={clearAiSearch} className="text-xs text-neutral-400 hover:text-white">
              返回全部短剧
            </button>
          </div>
          {aiItems.length === 0 ? (
            <div className="rounded-xl bg-neutral-900 py-10 text-center text-xs text-neutral-400">
              暂未找到匹配短剧，换个描述试试吧
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {aiItems.map(({ drama, reason }) => (
                <DramaCard key={drama.id} drama={drama} reason={reason} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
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
              {error}（请确认后端已启动且数据库正常）
            </div>
          )}
          {!loading && !error && (
            <div className="grid grid-cols-2 gap-3">
              {dramas.map((drama) => (
                <DramaCard key={drama.id} drama={drama} />
              ))}
            </div>
          )}
        </>
      )}

      <CheckInModal open={checkInOpen} onClose={() => setCheckInOpen(false)} />
    </div>
  )
}
