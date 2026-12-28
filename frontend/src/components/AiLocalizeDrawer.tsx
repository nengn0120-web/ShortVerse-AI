import { useEffect, useState } from 'react'
import { Check, Copy, Globe2, RotateCcw, Sparkles, Square, Subtitles, X } from 'lucide-react'
import { fetchAiQuota } from '../api/ai'
import { saveEpisodeSubtitles } from '../api/drama'
import { useSseStream } from '../hooks/useSseStream'
import { useAuthStore } from '../stores/useAuthStore'
import type {
  AiQuota,
  Episode,
  LocalizeStyle,
  LocalizeTargetLang,
  SubtitleTrack,
} from '../types'

interface AiLocalizeDrawerProps {
  open: boolean
  dramaTitle: string
  episode: Episode | null
  videoDurationSec?: number
  onSubtitleApplied?: (track: SubtitleTrack) => void
  onClose: () => void
}

const LANG_OPTIONS: Array<{ value: LocalizeTargetLang; label: string; sub: string }> = [
  { value: 'en-US', label: '北美英语', sub: 'en-US' },
  { value: 'es-ES', label: '拉美西语', sub: 'es-ES' },
  { value: 'id-ID', label: '印尼语', sub: 'id-ID' },
]

const STYLE_OPTIONS: Array<{ value: LocalizeStyle; label: string }> = [
  { value: 'viral', label: '爆款高张力（前3秒钩子）' },
  { value: 'natural', label: '自然地道（母语日常）' },
]

export function AiLocalizeDrawer({
  open,
  dramaTitle,
  episode,
  videoDurationSec,
  onSubtitleApplied,
  onClose,
}: AiLocalizeDrawerProps) {
  const token = useAuthStore((s) => s.token)
  const openAuthModal = useAuthStore((s) => s.openAuthModal)
  const { text, isStreaming, error, start, stop, reset } = useSseStream()

  const [targetLang, setTargetLang] = useState<LocalizeTargetLang>('en-US')
  const [style, setStyle] = useState<LocalizeStyle>('viral')
  const [quota, setQuota] = useState<AiQuota | null>(null)
  const [copied, setCopied] = useState(false)
  const [savingSub, setSavingSub] = useState(false)
  const [subNotice, setSubNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!open) {
      stop()
      return
    }
    let cancelled = false
    fetchAiQuota()
      .then((res) => {
        if (!cancelled) setQuota(res.data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [open, token, stop])

  useEffect(() => {
    reset()
    setSubNotice(null)
  }, [episode?.id, reset])

  if (!open || !episode) return null

  const handleGenerate = async () => {
    if (!token) {
      openAuthModal()
      return
    }
    setCopied(false)
    setSubNotice(null)
    await start('/api/ai/stream/localize', {
      episodeId: episode.id,
      targetLang,
      style,
    })
    fetchAiQuota()
      .then((res) => setQuota(res.data))
      .catch(() => {})
  }

  const handleApplySubtitles = async () => {
    if (!token) {
      openAuthModal()
      return
    }
    if (!text) return
    setSavingSub(true)
    setSubNotice(null)
    try {
      const res = await saveEpisodeSubtitles(episode.id, {
        lang: targetLang,
        rawText: text,
        durationSec: videoDurationSec && videoDurationSec > 5 ? Math.round(videoDurationSec) : undefined,
      })
      onSubtitleApplied?.(res.data)
      setSubNotice(`已生成 ${res.data.cues.length} 条 ${res.data.label} 字幕并载入播放器，关闭抽屉即可观看！`)
    } catch (err) {
      setSubNotice((err as Error).message || '载入字幕失败，请稍后重试')
    } finally {
      setSavingSub(false)
    }
  }

  const handleCopy = async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限拒绝
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 backdrop-blur-sm"
      onClick={() => {
        stop()
        onClose()
      }}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-md flex-col rounded-t-3xl border-t border-white/10 bg-neutral-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
              <Globe2 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white">AI 出海本地化工坊</h3>
              <p className="text-[11px] text-neutral-400">
                {dramaTitle} · 第 {episode.episodeNo} 集
                {quota ? ` · 今日剩余 ${quota.remaining}/${quota.dailyLimit} 次` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stop()
              onClose()
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 hover:text-white"
            aria-label="关闭本地化工坊"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 grid grid-cols-3 gap-2">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              disabled={isStreaming}
              onClick={() => setTargetLang(opt.value)}
              className={`rounded-xl border px-2 py-2 text-center transition ${
                targetLang === opt.value
                  ? 'border-rose-500 bg-rose-500/15 text-white'
                  : 'border-white/10 bg-neutral-950 text-neutral-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-semibold">{opt.label}</div>
              <div className="text-[10px] opacity-70">{opt.sub}</div>
            </button>
          ))}
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2">
          {STYLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              disabled={isStreaming}
              onClick={() => setStyle(opt.value)}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
                style === opt.value
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-neutral-950 text-neutral-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        {subNotice && (
          <div className="mb-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {subNotice}
          </div>
        )}

        <div className="min-h-[210px] flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-neutral-950 p-3.5 text-xs leading-relaxed text-neutral-200">
          {text ? (
            <div className="whitespace-pre-wrap break-words">
              {text}
              {isStreaming && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-rose-400 align-middle" />
              )}
            </div>
          ) : isStreaming ? (
            <div className="text-neutral-400">AI 编剧正在构思海外地道台词与黄金 3 秒钩子...</div>
          ) : (
            <div className="text-neutral-500">
              选择目标语种与风格后点击「开始流式改写」，完成后可一键载入为本集视频实时字幕。
            </div>
          )}
        </div>

        <div className="mt-3 flex shrink-0 gap-2">
          {isStreaming ? (
            <button
              type="button"
              onClick={stop}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-neutral-800 py-2.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/40 hover:bg-neutral-700"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              中断生成
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 py-2.5 text-xs font-semibold text-white hover:opacity-90"
            >
              {text ? <RotateCcw className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
              {!token ? '登录后开始改写' : text ? '重新生成' : '开始流式改写'}
            </button>
          )}

          {text && !isStreaming && (
            <>
              <button
                type="button"
                onClick={handleApplySubtitles}
                disabled={savingSub}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30 hover:bg-emerald-500/30 disabled:opacity-50"
              >
                <Subtitles className="h-3.5 w-3.5" />
                {savingSub ? '载入中' : '载入字幕'}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-neutral-800 px-2.5 text-xs text-neutral-200 hover:bg-neutral-700"
                title="复制全部文本"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
