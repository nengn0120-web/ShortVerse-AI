import { User } from 'lucide-react'
import { useAuthStore } from '../stores/useAuthStore'

export function MyPage() {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="mx-auto max-w-md px-4 pb-20 pt-8">
      <div className="flex items-center gap-3 rounded-2xl bg-neutral-900 p-4 ring-1 ring-white/5">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
          <User className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-base font-semibold">{user?.nickname ?? '未登录'}</h1>
          <p className="text-xs text-neutral-400">
            {user ? `金币余额：${user.coinBalance}` : 'Day 2 接入账号密码登录与一键游客体验'}
          </p>
        </div>
      </div>
    </div>
  )
}
