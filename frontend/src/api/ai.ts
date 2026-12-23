import request from './request'
import type { AiQuota, AiSearchResponse, ApiResult } from '../types'

export const aiSearchDramas = (query: string) =>
  request.post<never, ApiResult<AiSearchResponse>>('/ai/search', { query })

export const fetchAiQuota = () =>
  request.get<never, ApiResult<AiQuota>>('/ai/quota')
