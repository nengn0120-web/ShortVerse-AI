import { FastForward, PlayCircle, Subtitles } from 'lucide-react'
import type { SubtitleTrack } from '../types'

interface VideoSubtitleBarProps {
  tracks: SubtitleTrack[]
  activeLang: string
  onChangeLang: (lang: string) => void
  playbackRate: number
  onChangeRate: (rate: number) => void
  autoPlayNext: boolean
  onToggleAutoNext: () => void
}

const RATES = [1, 1.25, 1.5]

export function VideoSubtitleBar({
  tracks,
  activeLang,
  onChangeLang,
  playbackRate,
  onChangeRate,
  autoPlayNext,
  onToggleAutoNext,
}: VideoSubtitleBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-y border-white/10 bg-neutral-950/90 px-4 py-2 text-[11px]">
      <div className="flex flex-wrap items-center gap-1">
        <Subtitles className="mr-0.5 h-3.5 w-3.5 text-amber-400" />
        <button
          type="button"
          onClick={() => onChangeLang('off')}
          className={`rounded-md px-2 py-0.5 transition ${
            activeLang === 'off'
              ? 'bg-neutral-700 font-semibold text-white'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          关
        </button>
        {tracks.map((track) => (
          <button
            key={track.lang}
            type="button"
            onClick={() => onChangeLang(track.lang)}
            className={`rounded-md px-2 py-0.5 transition ${
              activeLang === track.lang
                ? 'bg-rose-500 font-semibold text-white'
                : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            {track.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const idx = RATES.indexOf(playbackRate)
            onChangeRate(RATES[(idx + 1) % RATES.length])
          }}
          className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2 py-0.5 text-neutral-200 hover:bg-neutral-800"
          title="点击切换播放倍速"
        >
          <FastForward className="h-3 w-3 text-amber-300" />
          {playbackRate}x
        </button>

        <button
          type="button"
          onClick={onToggleAutoNext}
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition ${
            autoPlayNext
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-neutral-900 text-neutral-400'
          }`}
          title="播完自动切下一集"
        >
          <PlayCircle className="h-3 w-3" />
          连播{autoPlayNext ? '开' : '关'}
        </button>
      </div>
    </div>
  )
}
