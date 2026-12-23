import { Lock, Unlock } from 'lucide-react'
import type { Episode } from '../types'

interface EpisodeGridProps {
  episodes: Episode[]
  activeEpId: number | null
  coinPerEpisode: number
  onSelect: (ep: Episode) => void
}

export function EpisodeGrid({
  episodes,
  activeEpId,
  coinPerEpisode,
  onSelect,
}: EpisodeGridProps) {
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-white">选集（共 {episodes.length} 集）</span>
        <span className="text-[11px] text-neutral-400">免费 / 已解锁可直接播放</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {episodes.map((ep) => {
          const epUnlocked = ep.isFree || ep.unlocked
          const isCurrent = activeEpId === ep.id
          return (
            <button
              key={ep.id}
              type="button"
              onClick={() => onSelect(ep)}
              className={`relative flex flex-col items-center justify-center rounded-xl py-2.5 text-xs font-medium transition ${
                isCurrent
                  ? 'bg-rose-500 text-white'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <span>第 {ep.episodeNo} 集</span>
              <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] opacity-80">
                {ep.isFree ? (
                  '免费'
                ) : epUnlocked ? (
                  <>
                    <Unlock className="h-2.5 w-2.5" />
                    已解锁
                  </>
                ) : (
                  <>
                    <Lock className="h-2.5 w-2.5" />
                    {coinPerEpisode}币
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
