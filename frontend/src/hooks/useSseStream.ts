import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuthStore } from '../stores/useAuthStore'

interface StreamState {
  text: string
  isStreaming: boolean
  error: string | null
}

/**
 * 通用 SSE 流式读取 Hook（适配 POST /api/ai/stream/**）
 * 自动在组件卸载或手动 stop() 时通过 AbortController 清理连接
 */
export function useSseStream() {
  const [state, setState] = useState<StreamState>({
    text: '',
    isStreaming: false,
    error: null,
  })
  const abortRef = useRef<AbortController | null>(null)

  const stop = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setState((prev) => ({ ...prev, isStreaming: false }))
  }, [])

  const start = useCallback(async (url: string, body: Record<string, unknown>) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const token = useAuthStore.getState().token

    setState({ text: '', isStreaming: true, error: null })

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })

      if (!response.ok || !response.body) {
        throw new Error(`流式请求失败 (${response.status})`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const rawLine of lines) {
          const line = rawLine.trim()
          if (!line.startsWith('data:')) continue
          const payload = line.slice(5).trim()
          if (payload === '[DONE]') {
            setState((prev) => ({ ...prev, isStreaming: false }))
            return
          }
          try {
            const parsed = JSON.parse(payload) as { delta?: string }
            if (parsed.delta) {
              setState((prev) => ({ ...prev, text: prev.text + parsed.delta }))
            }
          } catch {
            // 忽略非 JSON 心跳或半包
          }
        }
      }
      setState((prev) => ({ ...prev, isStreaming: false }))
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      setState((prev) => ({
        ...prev,
        isStreaming: false,
        error: (err as Error).message || '生成失败，请重试',
      }))
    }
  }, [])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  return { ...state, start, stop }
}
