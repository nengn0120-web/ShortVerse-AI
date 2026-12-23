import { useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Compass, User } from 'lucide-react'
import { fetchCurrentUser } from './api/auth'
import { AuthModal } from './components/AuthModal'
import { DiscoverPage } from './pages/DiscoverPage'
import { MyPage } from './pages/MyPage'
import { PlayerPage } from './pages/PlayerPage'
import { useAuthStore } from './stores/useAuthStore'

function BottomNav() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/play/')) return null

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md border-t border-white/10 bg-neutral-950/95 backdrop-blur">
      <Link
        to="/"
        className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
          pathname === '/' ? 'text-rose-400' : 'text-neutral-400'
        }`}
      >
        <Compass className="h-4 w-4" />
        发现
      </Link>
      <Link
        to="/my"
        className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
          pathname === '/my' ? 'text-rose-400' : 'text-neutral-400'
        }`}
      >
        <User className="h-4 w-4" />
        我的
      </Link>
    </nav>
  )
}

export default function App() {
  const token = useAuthStore((s) => s.token)
  const setUser = useAuthStore((s) => s.setUser)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchCurrentUser()
      .then((res) => {
        if (!cancelled) setUser(res.data)
      })
      .catch(() => {
        // 40100 已在 axios 拦截器中自动清理登录态
      })
    return () => {
      cancelled = true
    }
  }, [token, setUser])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-neutral-950 text-white">
        <Routes>
          <Route path="/" element={<DiscoverPage />} />
          <Route path="/play/:dramaId" element={<PlayerPage />} />
          <Route path="/my" element={<MyPage />} />
        </Routes>
        <BottomNav />
        <AuthModal />
      </div>
    </BrowserRouter>
  )
}
