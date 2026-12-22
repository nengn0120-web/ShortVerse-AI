export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export interface Drama {
  id: number
  title: string
  titleEn?: string
  category: string
  tags: string
  coverUrl: string
  summary: string
  totalEpisodes: number
  freeEpisodes: number
  coinPerEpisode: number
  viewsCount: number
  likesCount: number
}

export interface Episode {
  id: number
  dramaId: number
  episodeNo: number
  title: string
  videoUrl: string
  durationSec: number
  scriptText: string
  isFree: boolean
  unlocked?: boolean
}

export interface UserInfo {
  id: number
  username: string
  nickname: string
  isGuest: boolean
  coinBalance: number
}

export const resolveMediaUrl = (path?: string): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined) ?? ''
  return `${base.replace(/\/$/, '')}${path}`
}
