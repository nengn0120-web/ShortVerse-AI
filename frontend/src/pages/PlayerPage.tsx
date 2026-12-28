import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Globe2, Heart, Lock, Sparkles } from 'lucide-react'
import {
  fetchDramaDetail,
  fetchEpisodeSubtitles,
  reportWatchProgress,
  toggleFavoriteDrama,
} from '../api/drama'
import { AiLocalizeDrawer } from '../components/AiLocalizeDrawer'
import { EpisodeGrid } from '../components/EpisodeGrid'
import { UnlockModal } from '../components/UnlockModal'
import { VideoSubtitleBar } from '../components/VideoSubtitleBar'
import { useAuthStore } from '../stores/useAuthStore'
import {
  resolveMediaUrl,
  type Drama,
  type Episode,
  type SubtitleTrack,
  type UnlockResponse,
} from '../types'

export function PlayerPage() {
  const { dramaId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const token = useAuthStore((s) => s.token)
  const openAuthModal = useAuthStore((s) => s.openAuthModal)

  const [drama, setDrama] = useState<Drama | null>(null)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [activeEpId, setActiveEpId] = useState<number | null>(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [subtitles, setSubtitles] = useState<SubtitleTrack[]>([])
  const [activeSubLang, setActiveSubLang] = useState<string>('zh-CN')
  const [currentTime, setCurrentTime] = useState(0)
  const [videoDurationSec, setVideoDurationSec] = useState<number>(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [autoPlayNext, setAutoPlayNext] = useState(true)

  const [unlockModalOpen, setUnlockModalOpen] = useState(false)
  const [localizeOpen, setLocalizeOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const lastReportRef = useRef<number>(0)

  const requestedEpNo = Number(searchParams.get('ep') ?? '0')

  useEffect(() => {
    if (!dramaId) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchDramaDetail(Number(dramaId))
      .then((res) => {
        if (cancelled) return
        setDrama(res.data.drama)
        setEpisodes(res.data.episodes)
        setIsFavorite(res.data.isFavorite)
        setActiveEpId((prev) => {
          if (prev && res.data.episodes.some((ep) => ep.id === prev)) return prev
          const matched = requestedEpNo
            ? res.data.episodes.find((ep) => ep.episodeNo === requestedEpNo)
            : undefined
          return matched?.id ?? res.data.episodes[0]?.id ?? null
        })
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || '加载短剧详情失败')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [dramaId, token, requestedEpNo])

  const activeEp = episodes.find((ep) => ep.id === activeEpId) ?? null
  const canPlay = Boolean(activeEp && (activeEp.isFree || activeEp.unlocked))

  useEffect(() => {
    if (!activeEp) {
      setSubtitles([])
      return
    }
    let cancelled = false
    setCurrentTime(0)
    setVideoDurationSec(activeEp.durationSec || 0)
    fetchEpisodeSubtitles(activeEp.id)
      .then((res) => {
        if (cancelled) return
        setSubtitles(res.data)
        const foreignTrack = res.data.find((t) => t.lang !== 'zh-CN')
        setActiveSubLang(foreignTrack ? foreignTrack.lang : 'off')
      })
      .catch(() => {
        if (!cancelled) setSubtitles([])
      })
    return () => {
      cancelled = true
    }
  }, [activeEp?.id, activeEp?.durationSec])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate
    }
  }, [playbackRate, activeEp?.id])

  const activeSubtitleText = useMemo(() => {
    if (activeSubLang === 'off') return ''
    const track = subtitles.find((t) => t.lang === activeSubLang)
    if (!track) return ''
    const cue = track.cues.find((c) => currentTime >= c.startSec && currentTime <= c.endSec)
    return cue?.text ?? ''
  }, [subtitles, activeSubLang, currentTime])

  const pushProgress = useCallback(
    (progressSec: number, force = false) => {
      if (!token || !drama || !activeEp || !canPlay) return
      const now = Date.now()
      if (!force && now - lastReportRef.current < 8000) return
      lastReportRef.current = now
      void reportWatchProgress({
        dramaId: drama.id,
        episodeId: activeEp.id,
        progressSec: Math.max(0, Math.floor(progressSec)),
      }).catch(() => {})
    },
    [token, drama, activeEp, canPlay]
  )

  const handleSelectEpisode = (ep: Episode) => {
    setActiveEpId(ep.id)
    setSearchParams({ ep: String(ep.episodeNo) }, { replace: true })
    if (!ep.isFree && !ep.unlocked) {
      setUnlockModalOpen(true)
    }
  }

  const handleVideoEnded = () => {
    if (!activeEp) return
    pushProgress(videoDurationSec || activeEp.durationSec, true)
    if (!autoPlayNext) return
    const idx = episodes.findIndex((ep) => ep.id === activeEp.id)
    const nextEp = idx >= 0 ? episodes[idx + 1] : undefined
    if (nextEp) {
      handleSelectEpisode(nextEp)
    }
  }

  const handleToggleFavorite = async () => {
    if (!drama) return
    if (!token) {
      openAuthModal()
      return
    }
    try {
      const res = await toggleFavoriteDrama(drama.id)
      setIsFavorite(res.data.isFavorite)
    } catch {
      // 忽略瞬时网络错误
    }
  }

  const handleUnlocked = (res: UnlockResponse) => {
    setEpisodes((prev) =>
      prev.map((ep) =>
        ep.id === res.episodeId
          ? { ...ep, unlocked: true, videoUrl: res.videoUrl || ep.videoUrl }
          : ep
      )
    )
  }

  const handleSubtitleApplied = (track: SubtitleTrack) => {
    setSubtitles((prev) => {
      const filtered = prev.filter((item) => item.lang !== track.lang)
      return [...filtered, track]
    })
    setActiveSubLang(track.lang)
  }

  return (
    <div className="min-h-screen bg-neutral-950 sm:flex sm:items-start sm:justify-center sm:py-4">
      <div className="mx-auto min-h-screen w-full max-w-md bg-black pb-12 sm:min-h-0 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-white/10 sm:shadow-2xl">
        <header className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              to="/"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white hover:bg-neutral-800"
              aria-label="返回发现页"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-white">
                {drama?.title ?? '加载中...'}
              </h1>
              {activeEp && (
                <p className="truncate text-[11px] text-neutral-400">
                  第 {activeEp.episodeNo} 集 · {activeEp.title}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                isFavorite
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white'
              }`}
              aria-label="收藏短剧"
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setLocalizeOpen(true)}
              disabled={!activeEp}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-40"
            >
              <Globe2 className="h-3.5 w-3.5" />
              AI 本地化
            </button>
          </div>
        </header>

        {loading && (
          <div className="flex aspect-[9/16] max-h-[65vh] items-center justify-center bg-neutral-900 text-xs text-neutral-400">
            正在加载剧集...
          </div>
        )}

        {error && (
          <div className="m-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}

        {!loading && !error && activeEp && (
          <>
            <div className="relative aspect-[9/16] max-h-[65vh] w-full overflow-hidden bg-neutral-900">
              {canPlay ? (
                <>
                  <video
                    ref={videoRef}
                    key={activeEp.id}
                    src={resolveMediaUrl(activeEp.videoUrl)}
                    controls
                    playsInline
                    onLoadedMetadata={(e) => {
                      e.currentTarget.playbackRate = playbackRate
                      if (Number.isFinite(e.currentTarget.duration)) {
                        setVideoDurationSec(e.currentTarget.duration)
                      }
                    }}
                    onTimeUpdate={(e) => {
                      const sec = e.currentTarget.currentTime
                      setCurrentTime(sec)
                      pushProgress(sec)
                    }}
                    onPause={(e) => pushProgress(e.currentTarget.currentTime, true)}
                    onEnded={handleVideoEnded}
                    className="h-full w-full object-cover"
                  />
                  {activeSubtitleText && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-14 flex justify-center">
                      <span className="max-w-full rounded-lg bg-black/75 px-3 py-1.5 text-center text-xs font-medium leading-snug text-white shadow-lg backdrop-blur-sm">
                        {activeSubtitleText}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-neutral-900 to-black px-6 text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                    <Lock className="h-7 w-7" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      第 {activeEp.episodeNo} 集为付费剧集
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      解锁需消耗 {drama?.coinPerEpisode ?? 20} 金币，支持一键领体验币
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUnlockModalOpen(true)}
                    className="mt-1 rounded-full bg-rose-500 px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600"
                  >
                    立即解锁本集
                  </button>
                </div>
              )}
            </div>

            <VideoSubtitleBar
              tracks={subtitles}
              activeLang={activeSubLang}
              onChangeLang={setActiveSubLang}
              playbackRate={playbackRate}
              onChangeRate={setPlaybackRate}
              autoPlayNext={autoPlayNext}
              onToggleAutoNext={() => setAutoPlayNext((prev) => !prev)}
            />

            <div className="px-4 pt-3.5">
              <div className="rounded-xl border border-white/10 bg-neutral-900/70 p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">本集台词 / 剧情片段</span>
                  <button
                    type="button"
                    onClick={() => setLocalizeOpen(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200"
                  >
                    <Sparkles className="h-3 w-3" />
                    AI 改写并载入字幕
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-neutral-400">{activeEp.scriptText}</p>
              </div>

              <EpisodeGrid
                episodes={episodes}
                activeEpId={activeEp.id}
                coinPerEpisode={drama?.coinPerEpisode ?? 20}
                onSelect={handleSelectEpisode}
              />
            </div>
          </>
        )}
      </div>

      <UnlockModal
        open={unlockModalOpen}
        dramaTitle={drama?.title ?? ''}
        episode={activeEp}
        coinCost={drama?.coinPerEpisode ?? 20}
        onClose={() => setUnlockModalOpen(false)}
        onUnlocked={handleUnlocked}
      />

      <AiLocalizeDrawer
        open={localizeOpen}
        dramaTitle={drama?.title ?? ''}
        episode={activeEp}
        videoDurationSec={videoDurationSec}
        onSubtitleApplied={handleSubtitleApplied}
        onClose={() => setLocalizeOpen(false)}
      />
    </div>
  )
}
