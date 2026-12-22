import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Compass, User } from 'lucide-react'
import { DiscoverPage } from './pages/DiscoverPage'
import { PlayerPage } from './pages/PlayerPage'
import { MyPage } from './pages/MyPage'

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
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-neutral-950 text-white">
        <Routes>
          <Route path="/" element={<DiscoverPage />} />
          <Route path="/play/:dramaId" element={<PlayerPage />} />
          <Route path="/my" element={<MyPage />} />
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
