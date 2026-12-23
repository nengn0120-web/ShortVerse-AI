import { useEffect, useState } from 'react'
import { Clock, Coins, Gift, LogOut, Sparkles, Unlock, User } from 'lucide-react'
import {
  demoTopup,
  fetchUnlockRecords,
  fetchWatchHistory,
  guestLogin,
} from '../api/auth'
import { MyRecordList } from '../components/MyRecordList'
import { useAuthStore } from '../stores/useAuthStore'
import type { UnlockRecordItem, WatchHistoryItem } from '../types'

type RecordTab = 'history' | 'unlocks'

export function MyPage() {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const setAuth = useAuthStore((s) => s.setAuth)
  const updateCoinBalance = useAuthStore((s) => s.updateCoinBalance)
  const openAuthModal = useAuthStore((s) => s.openAuthModal)
  const logout = useAuthStore((s) => s.logout)

  const [tab, setTab] = useState<RecordTab>('history')
  const [history, setHistory] = useState<WatchHistoryItem[]>([])
  const [unlocks, setUnlocks] = useState<UnlockRecordItem[]>([])
  const [loadingList, setLoadingList] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setHistory([])
      setUnlocks([])
      return
    }
    let cancelled = false
    setLoadingList(true)
    Promise.all([fetchWatchHistory(), fetchUnlockRecords()])
      .then(([histRes, unlockRes]) => {
        if (cancelled) return
        setHistory(histRes.data)
        setUnlocks(unlockRes.data)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingList(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const handleGuestLogin = async () => {
    setActionBusy(true)
    setNotice(null)
    try {
      const res = await guestLogin()
      setAuth(res.data.token, res.data.user)
      setNotice('已开启游客体验，赠送体验金币！')
    } catch (err) {
      setNotice((err as Error).message || '游客登录失败')
    } finally {
      setActionBusy(false)
    }
  }

  const handleTopup = async () => {
    setActionBusy(true)
    setNotice(null)
    try {
      const res = await demoTopup()
      updateCoinBalance(res.data.coinBalance)
      setNotice(`领取成功！当前余额 ${res.data.coinBalance} 金币`)
    } catch (err) {
      setNotice((err as Error).message || '领取体验币失败')
    } finally {
      setActionBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-6">
      <section className="rounded-2xl border border-white/10 bg-neutral-900 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
            <User className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-bold text-white">
                {user ? user.nickname : '未登录'}
              </h1>
              {user && (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                  {user.isGuest ? '游客体验' : '正式账号'}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-neutral-400">
              {user ? `@${user.username}` : '登录后可解锁付费剧集、记录进度与使用 AI 工坊'}
            </p>
          </div>
        </div>

        {user ? (
          <>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-neutral-950/90 px-3.5 py-3">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-amber-400" />
                <div>
                  <div className="text-[11px] text-neutral-400">当前金币余额</div>
                  <div className="text-lg font-bold text-amber-300">{user.coinBalance}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleTopup}
                disabled={actionBusy}
                className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:opacity-50"
              >
                <Gift className="h-3.5 w-3.5" />
                领体验币
              </button>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={openAuthModal}
                className="flex-1 rounded-xl border border-white/10 bg-neutral-800/80 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
              >
                {user.isGuest ? '切换 / 注册正式账号' : '切换账号'}
              </button>
              <button
                type="button"
                onClick={() => {
                  logout()
                  setNotice('已退出登录')
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-neutral-800/60 px-3.5 py-2 text-xs text-neutral-400 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                退出
              </button>
            </div>
          </>
        ) : (
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={openAuthModal}
              className="flex-1 rounded-xl bg-rose-500 py-2.5 text-xs font-semibold text-white hover:bg-rose-600"
            >
              账号登录 / 注册
            </button>
            <button
              type="button"
              onClick={handleGuestLogin}
              disabled={actionBusy}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/10 py-2.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              一键游客体验
            </button>
          </div>
        )}

        {notice && (
          <p className="mt-3 rounded-lg bg-white/5 px-3 py-2 text-xs text-amber-200">{notice}</p>
        )}
      </section>

      {user && (
        <section className="mt-5">
          <div className="mb-3 grid grid-cols-2 rounded-xl bg-neutral-900 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                tab === 'history' ? 'bg-rose-500 text-white' : 'text-neutral-400'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              观看历史 ({history.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('unlocks')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                tab === 'unlocks' ? 'bg-rose-500 text-white' : 'text-neutral-400'
              }`}
            >
              <Unlock className="h-3.5 w-3.5" />
              已解锁 ({unlocks.length})
            </button>
          </div>

          <MyRecordList tab={tab} loading={loadingList} history={history} unlocks={unlocks} />
        </section>
      )}
    </div>
  )
}
