import { useState, type FormEvent } from 'react'
import { Sparkles, X } from 'lucide-react'
import { guestLogin, loginAccount, registerAccount } from '../api/auth'
import { useAuthStore } from '../stores/useAuthStore'

type AuthMode = 'login' | 'register'

export function AuthModal() {
  const open = useAuthStore((s) => s.authModalOpen)
  const closeAuthModal = useAuthStore((s) => s.closeAuthModal)
  const setAuth = useAuthStore((s) => s.setAuth)

  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open) return null

  const resetForm = () => {
    setUsername('')
    setPassword('')
    setNickname('')
    setError(null)
  }

  const handleClose = () => {
    if (submitting) return
    setError(null)
    closeAuthModal()
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedUser = username.trim()
    if (!trimmedUser || !password) {
      setError('请输入用户名和密码')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const res =
        mode === 'login'
          ? await loginAccount({ username: trimmedUser, password })
          : await registerAccount({
              username: trimmedUser,
              password,
              nickname: nickname.trim() || undefined,
            })
      setAuth(res.data.token, res.data.user)
      resetForm()
    } catch (err) {
      setError((err as Error).message || '操作失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGuest = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const res = await guestLogin()
      setAuth(res.data.token, res.data.user)
      resetForm()
    } catch (err) {
      setError((err as Error).message || '游客体验创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-neutral-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              {mode === 'login' ? '登录 ShortVerse' : '注册新账号'}
            </h2>
            <p className="text-xs text-neutral-400">解锁付费剧集、同步进度与 AI 本地化工坊</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 hover:text-white"
            aria-label="关闭登录弹窗"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-xl bg-neutral-800/80 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={`rounded-lg py-1.5 transition ${
              mode === 'login' ? 'bg-rose-500 text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            账号登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
            }}
            className={`rounded-lg py-1.5 transition ${
              mode === 'register' ? 'bg-rose-500 text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            快速注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-neutral-400">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="3~32 位字母或数字"
              autoComplete="username"
              className="w-full rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-neutral-400">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 位密码"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs text-neutral-400">昵称（选填）</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="给自己起个名字"
                className="w-full rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-rose-500 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
          >
            {submitting ? '提交中...' : mode === 'login' ? '立即登录' : '注册并送 200 体验币'}
          </button>
        </form>

        <div className="my-3 flex items-center gap-2 text-[11px] text-neutral-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>或免注册体验</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGuest}
          disabled={submitting}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 py-2.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          一键游客体验（自动赠送体验金币）
        </button>
      </div>
    </div>
  )
}
