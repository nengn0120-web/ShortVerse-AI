import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { resolveMediaUrl, type Drama } from '../types'

interface DramaCardProps {
  drama: Drama
  reason?: string
}

export function DramaCard({ drama, reason }: DramaCardProps) {
  return (
    <Link
      to={`/play/${drama.id}`}
      className={`group overflow-hidden rounded-xl bg-neutral-900 transition ${
        reason
          ? 'ring-1 ring-amber-400/20 hover:ring-rose-500/60'
          : 'ring-1 ring-white/5 hover:ring-rose-500/50'
      }`}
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
        <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/80 via-black/10 to-transparent p-2.5">
          <span className="inline-flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white/90">
            <Play className="h-2.5 w-2.5 fill-current" />
            {drama.totalEpisodes} 集
          </span>
          {!reason && (
            <span className="rounded bg-rose-500/80 px-1.5 py-0.5 text-[10px] text-white">
              前 {drama.freeEpisodes} 集免费
            </span>
          )}
        </div>
      </div>
      <div className="p-2.5">
        <h2 className="line-clamp-1 text-sm font-semibold text-white">{drama.title}</h2>
        {reason ? (
          <div className="mt-1.5 rounded-lg bg-amber-500/10 px-2 py-1 text-[11px] leading-snug text-amber-200">
            💡 {reason}
          </div>
        ) : (
          <p className="mt-1 line-clamp-1 text-[11px] text-neutral-400">{drama.tags}</p>
        )}
      </div>
    </Link>
  )
}
