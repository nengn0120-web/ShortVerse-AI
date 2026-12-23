import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import {
  resolveMediaUrl,
  type UnlockRecordItem,
  type WatchHistoryItem,
} from '../types'

interface MyRecordListProps {
  tab: 'history' | 'unlocks'
  loading: boolean
  history: WatchHistoryItem[]
  unlocks: UnlockRecordItem[]
}

function formatTime(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16).replace('T', ' ')
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`
}

export function MyRecordList({ tab, loading, history, unlocks }: MyRecordListProps) {
  if (loading) {
    return <div className="py-10 text-center text-xs text-neutral-500">正在加载记录...</div>
  }

  if (tab === 'history') {
    if (history.length === 0) {
      return (
        <div className="rounded-xl bg-neutral-900/60 py-10 text-center text-xs text-neutral-500">
          暂无观看历史，去发现页挑一部短剧看看吧
        </div>
      )
    }
    return (
      <div className="space-y-2.5">
        {history.map((item) => (
          <Link
            key={`${item.dramaId}-${item.episodeId}`}
            to={`/play/${item.dramaId}?ep=${item.episodeNo}`}
            className="flex items-center gap-3 rounded-xl bg-neutral-900 p-2.5 ring-1 ring-white/5 hover:ring-rose-500/40"
          >
            <img
              src={resolveMediaUrl(item.coverUrl)}
              alt={item.dramaTitle}
              className="h-16 w-12 shrink-0 rounded-lg bg-neutral-800 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-sm font-semibold text-white">{item.dramaTitle}</h3>
                {item.isFavorite && (
                  <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" />
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-neutral-400">
                看到第 {item.episodeNo} 集 · {item.episodeTitle}
              </p>
              <p className="mt-1 text-[11px] text-neutral-500">
                进度 {item.progressSec}s · {formatTime(item.watchedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    )
  }

  if (unlocks.length === 0) {
    return (
      <div className="rounded-xl bg-neutral-900/60 py-10 text-center text-xs text-neutral-500">
        还没有解锁过付费剧集
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      {unlocks.map((item) => (
        <Link
          key={item.id}
          to={`/play/${item.dramaId}?ep=${item.episodeNo}`}
          className="flex items-center gap-3 rounded-xl bg-neutral-900 p-2.5 ring-1 ring-white/5 hover:ring-amber-400/40"
        >
          <img
            src={resolveMediaUrl(item.coverUrl)}
            alt={item.dramaTitle}
            className="h-16 w-12 shrink-0 rounded-lg bg-neutral-800 object-cover"
          />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-white">{item.dramaTitle}</h3>
            <p className="mt-0.5 truncate text-xs text-neutral-400">
              第 {item.episodeNo} 集 · {item.episodeTitle}
            </p>
            <p className="mt-1 text-[11px] text-amber-300">
              已解锁（-{item.coinsSpent} 金币）· {formatTime(item.createdAt)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  )
}
