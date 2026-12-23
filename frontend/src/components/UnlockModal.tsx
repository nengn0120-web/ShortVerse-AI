import { useState } from 'react'
import { Coins, Gift, Lock, X } from 'lucide-react'
import { demoTopup } from '../api/auth'
import { unlockEpisode } from '../api/drama'
import { useAuthStore } from '../stores/useAuthStore'
import type { Episode, UnlockResponse } from '../types'

interface UnlockModalProps {
  open: boolean
  dramaTitle: string
  episode: Episode | null
  coinCost: number
  onClose: () => void
  onUnlocked: (res: UnlockResponse) => void
}

export function UnlockModal({
  open,
  dramaTitle,
  episode,
  coinCost,
  onClose,
  onUnlocked,
}: UnlockModalProps) {
  const user = useAuthStore((s) => s.user)
  const updateCoinBalance = useAuthStore((s) => s.updateCoinBalance)
  const openAuthModal = useAuthStore((s) => s.openAuthModal)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open || !episode) return null

  const notEnough = user ? user.coinBalance < coinCost : false

  const handleUnlock = async () => {
    if (!user) {
      openAuthModal()
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await unlockEpisode(episode.id)
      updateCoinBalance(res.data.coinBalance)
      onUnlocked(res.data)
      onClose()
    } catch (err) {
      setError((err as Error).message || '解锁失败，请稍后重试')
    } finally {
      setBusy(false)
    }
  }

  const handleTopup = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await demoTopup()
      updateCoinBalance(res.data.coinBalance)
    } catch (err) {
      setError((err as Error).message || '领取体验币失败')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
      onClick={() => !busy && onClose()}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-neutral-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white">解锁付费剧集</h3>
              <p className="text-[11px] text-neutral-400">
                {dramaTitle} · 第 {episode.episodeNo} 集
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => !busy && onClose()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 hover:text-white"
            aria-label="关闭解锁弹窗"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 rounded-xl bg-neutral-950 p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-neutral-400">本集解锁消耗</span>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
              <Coins className="h-3.5 w-3.5" />
              {coinCost} 金币
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-400">当前账户余额</span>
            <span className={`font-semibold ${notEnough ? 'text-rose-400' : 'text-emerald-400'}`}>
              {user ? `${user.coinBalance} 金币` : '未登录'}
            </span>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="mt-4 space-y-2">
          {!user ? (
            <button
              type="button"
              onClick={() => {
                onClose()
                openAuthModal()
              }}
              className="w-full rounded-xl bg-rose-500 py-2.5 text-sm font-semibold text-white hover:bg-rose-600"
            >
              先登录 / 一键游客体验
            </button>
          ) : notEnough ? (
            <button
              type="button"
              onClick={handleTopup}
              disabled={busy}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <Gift className="h-4 w-4" />
              {busy ? '领取中...' : '余额不足 · 免费领体验币'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleUnlock}
              disabled={busy}
              className="w-full rounded-xl bg-rose-500 py-2.5 text-sm font-semibold text-white hover:bg-rose-600 disabled:opacity-50"
            >
              {busy ? '正在解锁...' : `确认支付 ${coinCost} 金币解锁`}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
