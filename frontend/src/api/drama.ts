import request from './request'
import type {
  ApiResult,
  Drama,
  DramaDetail,
  FavoriteResponse,
  SubtitleTrack,
  UnlockResponse,
} from '../types'

export const fetchCategories = () =>
  request.get<never, ApiResult<string[]>>('/dramas/categories')

export const fetchDramas = (params?: {
  category?: string
  keyword?: string
  page?: number
  size?: number
}) => request.get<never, ApiResult<Drama[]>>('/dramas', { params })

export const fetchDramaDetail = (dramaId: number) =>
  request.get<never, ApiResult<DramaDetail>>(`/dramas/${dramaId}`)

export const unlockEpisode = (episodeId: number) =>
  request.post<never, ApiResult<UnlockResponse>>(`/episodes/${episodeId}/unlock`)

export const fetchEpisodeSubtitles = (episodeId: number) =>
  request.get<never, ApiResult<SubtitleTrack[]>>(`/episodes/${episodeId}/subtitles`)

export const saveEpisodeSubtitles = (
  episodeId: number,
  payload: { lang: string; rawText: string; durationSec?: number }
) => request.post<never, ApiResult<SubtitleTrack>>(`/episodes/${episodeId}/subtitles/save`, payload)

export const reportWatchProgress = (payload: {
  dramaId: number
  episodeId: number
  progressSec: number
}) => request.post<never, ApiResult<null>>('/watch/progress', payload)

export const toggleFavoriteDrama = (dramaId: number) =>
  request.post<never, ApiResult<FavoriteResponse>>(`/watch/favorite/${dramaId}`)
