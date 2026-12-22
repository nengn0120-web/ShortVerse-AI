import request from './request'
import type { ApiResult, Drama, Episode } from '../types'

export const fetchCategories = () =>
  request.get<never, ApiResult<string[]>>('/dramas/categories')

export const fetchDramas = (params?: { category?: string; keyword?: string }) =>
  request.get<never, ApiResult<Drama[]>>('/dramas', { params })

export const fetchDramaDetail = (dramaId: number) =>
  request.get<never, ApiResult<{ drama: Drama; episodes: Episode[] }>>(`/dramas/${dramaId}`)
