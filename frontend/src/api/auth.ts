import request from './request'
import type {
  ApiResult,
  AuthResponse,
  UnlockRecordItem,
  UserInfo,
  WatchHistoryItem,
} from '../types'

export const loginAccount = (payload: { username: string; password: string }) =>
  request.post<never, ApiResult<AuthResponse>>('/auth/login', payload)

export const registerAccount = (payload: {
  username: string
  password: string
  nickname?: string
}) => request.post<never, ApiResult<AuthResponse>>('/auth/register', payload)

export const guestLogin = () =>
  request.post<never, ApiResult<AuthResponse>>('/auth/guest', {})

export const fetchCurrentUser = () =>
  request.get<never, ApiResult<UserInfo>>('/auth/me')

export const demoTopup = () =>
  request.post<never, ApiResult<{ coinBalance: number }>>('/user/demo-topup')

export const fetchWatchHistory = () =>
  request.get<never, ApiResult<WatchHistoryItem[]>>('/user/history')

export const fetchUnlockRecords = () =>
  request.get<never, ApiResult<UnlockRecordItem[]>>('/user/unlocks')
