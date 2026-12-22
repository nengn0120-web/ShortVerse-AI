import axios from 'axios'
import { useAuthStore } from '../stores/useAuthStore'
import type { ApiResult } from '../types'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

request.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResult<unknown>
    if (body && typeof body.code === 'number' && body.code !== 0) {
      if (body.code === 40100) {
        useAuthStore.getState().logout()
      }
      return Promise.reject(new Error(body.message || '请求失败'))
    }
    return response.data
  },
  (error) => Promise.reject(error)
)

export default request
