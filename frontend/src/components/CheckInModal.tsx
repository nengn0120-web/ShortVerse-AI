import { useState } from 'react'
import { CalendarCheck2, Coins, Gift, Sparkles, X } from 'lucide-react'
import { demoTopup } from '../api/auth'
import { useAuthStore } from '../stores/useAuthStore'

interface CheckInModalProps {
  open: boolean
  onClose: () => void
}

const REWARDS = [
  { day: '第1天', coins: '+100' },
  { day: '第2天', coins: '+100' },
  { day: '第3天', coins: '+150' },
  { day: '第4天', coins: '+150' },
  { day: '第5天', coins: '+200' },
  { day: '第6天', coins: '+200' },
  { day: '第7天', coins: '+500' },
]

export function CheckInModal({ open, onClose }: CheckInModalProps) {
  const user = useAuthStore((s) => s.user)
  const updateCoinBalance = useAuthStore((s) => s.updateCoinBalance)
  const openAuthModal = useAuthStore((s) => s.openAuthModal)

  const [busy, setBusy] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  if (!open) return null

  const handleClaim = async () => {
    if (!user) {
      onClose()
      openAuthModal()
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      const res = await demoTopup()
      updateCoinBalance(res.data.coinBalance)
      setClaimed(true)
      setMessage(`签到成功！当前余额已更新为 ${res.data.coinBalance} 金币`)
    } catch (err) {
      setMessage((err as Error).message || '领取失败，请稍后重试')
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
        className="w-full max-w-sm rounded-2xl border border-amber-400/20 bg-neutral-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-300">
              <CalendarCheck2 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white">每日签到 · 免费领 Coin</h3>
              <p className="text-[11px] text-neutral-400">签到领金币，畅看海外热门付费剧集</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => !busy && onClose()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 hover:text-white"
            aria-label="关闭签到弹窗"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {REWARDS.map((item, index) => {
            const isToday = index === 0
            return (
              <div
                key={item.day}
                className={`flex flex-col items-center rounded-xl border p-2 text-center ${
                  index === 6 ? 'col-span-2' : ''
                } ${
                  isToday
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                    : 'border-white/10 bg-neutral-950 text-neutral-400'
                }`}
              >
                <span className="text-[10px]">{item.day}</span>
                <span className="mt-1 inline-flex items-center gap-0.5 text-xs font-bold text-amber-300">
                  <Coins className="h-3 w-3" />
                  {item.coins}
                </span>
              </div>
            )
          })}
        </div>

        {message && (
          <div className="mt-3 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            {message}
          </div>
        )}

        <button
          type="button"
          onClick={handleClaim}
          disabled={busy}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {claimed ? <Sparkles className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
          {!user ? '登录后立即签到领币' : busy ? '领取中...' : claimed ? '再领一次体验币' : '立即签到领体验币'}
        </button>
      </div>
    </div>
  )
}
