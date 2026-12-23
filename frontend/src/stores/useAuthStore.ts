import { create } from 'zustand'
import type { UserInfo } from '../types'

interface AuthState {
  token: string | null
  user: UserInfo | null
  authModalOpen: boolean
  setAuth: (token: string, user: UserInfo) => void
  setUser: (user: UserInfo) => void
  updateCoinBalance: (coinBalance: number) => void
  openAuthModal: () => void
  closeAuthModal: () => void
  logout: () => void
}

const TOKEN_KEY = 'shortverse_token'
const USER_KEY = 'shortverse_user'

function loadSavedUser(): UserInfo | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as UserInfo) : null
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem(TOKEN_KEY),
  user: loadSavedUser(),
  authModalOpen: false,
  setAuth: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    set({ token, user, authModalOpen: false })
  },
  setUser: (user) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    set({ user })
  },
  updateCoinBalance: (coinBalance) =>
    set((state) => {
      if (!state.user) return state
      const updatedUser = { ...state.user, coinBalance }
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser))
      return { user: updatedUser }
    }),
  openAuthModal: () => set({ authModalOpen: true }),
  closeAuthModal: () => set({ authModalOpen: false }),
  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    set({ token: null, user: null })
  },
}))
