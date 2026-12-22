import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Lock } from 'lucide-react'
import { fetchDramaDetail } from '../api/drama'
import { resolveMediaUrl, type Drama, type Episode } from '../types'

export function PlayerPage() {
  const { dramaId } = useParams()
  const [drama, setDrama] = useState<Drama | null>(null)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [activeEp, setActiveEp] = useState<Episode | null>(null)

  useEffect(() => {
    if (!dramaId) return
    let cancelled = false
    fetchDramaDetail(Number(dramaId)).then((res) => {
      if (cancelled) return
      setDrama(res.data.drama)
      setEpisodes(res.data.episodes)
      setActiveEp(res.data.episodes[0] ?? null)
    })
    return () => {
      cancelled = true
    }
  }, [dramaId])

  return (
    <div className="mx-auto min-h-screen max-w-md bg-black pb-12">
      <div className="flex items-center gap-2 px-4 py-3">
        <Link
          to="/"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="line-clamp-1 text-sm font-semibold">{drama?.title ?? '加载中...'}</h1>
      </div>

      <div className="relative aspect-[9/16] max-h-[65vh] w-full overflow-hidden bg-neutral-900">
        {activeEp?.isFree ? (
          <video
            key={activeEp.id}
            src={resolveMediaUrl(activeEp.videoUrl)}
            controls
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <Lock className="h-8 w-8 text-amber-400" />
            <p className="text-sm text-neutral-200">
              本集需 {drama?.coinPerEpisode ?? 20} 金币解锁（Day 2 接入解锁接口）
            </p>
          </div>
        )}
      </div>

      <div className="px-4 pt-4">
        <p className="text-xs leading-relaxed text-neutral-400">{activeEp?.scriptText}</p>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {episodes.map((ep) => (
            <button
              key={ep.id}
              onClick={() => setActiveEp(ep)}
              className={`rounded-lg py-2 text-xs font-medium transition ${
                activeEp?.id === ep.id
                  ? 'bg-rose-500 text-white'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {ep.episodeNo} 集 {!ep.isFree ? '🔒' : ''}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
