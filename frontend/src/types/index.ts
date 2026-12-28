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

export interface DramaDetail {
  drama: Drama
  episodes: Episode[]
  isFavorite: boolean
}

export interface UnlockResponse {
  episodeId: number
  unlocked: boolean
  coinBalance: number
  videoUrl: string
}

export interface FavoriteResponse {
  dramaId: number
  isFavorite: boolean
}

export interface WatchHistoryItem {
  dramaId: number
  dramaTitle: string
  coverUrl: string
  category: string
  episodeId: number
  episodeNo: number
  episodeTitle: string
  progressSec: number
  isFavorite: boolean
  watchedAt: string
}

export interface UnlockRecordItem {
  id: number
  dramaId: number
  dramaTitle: string
  coverUrl: string
  episodeId: number
  episodeNo: number
  episodeTitle: string
  coinsSpent: number
  createdAt: string
}

export interface UserInfo {
  id: number
  username: string
  nickname: string
  isGuest: boolean
  coinBalance: number
}

export interface AuthResponse {
  token: string
  user: UserInfo
}

export interface AiSearchItem {
  drama: Drama
  reason: string
}

export interface AiSearchResponse {
  mode: string
  items: AiSearchItem[]
}

export interface AiQuota {
  remaining: number
  dailyLimit: number
}

export type LocalizeTargetLang = 'en-US' | 'es-ES' | 'id-ID'
export type LocalizeStyle = 'viral' | 'natural'

export interface SubtitleCue {
  startSec: number
  endSec: number
  text: string
}

export interface SubtitleTrack {
  lang: string
  label: string
  cues: SubtitleCue[]
}

export const resolveMediaUrl = (path?: string): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined) ?? ''
  return `${base.replace(/\/$/, '')}${path}`
}
