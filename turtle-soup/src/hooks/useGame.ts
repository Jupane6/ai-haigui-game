import { useState } from 'react'
import type { TGameSession, TMessage, TStory } from '../types'

const MAX_HINTS = 3

/**
 * 游戏主逻辑 Hook（占位：后续接入 AI 与会话状态）
 */
export function useGame() {
  const [story, setStory] = useState<TStory | null>(null)
  const [messages, setMessages] = useState<TMessage[]>([])
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS)
  const [session, setSession] = useState<TGameSession | null>(null)

  return {
    story,
    setStory,
    messages,
    setMessages,
    hintsLeft,
    setHintsLeft,
    session,
    setSession,
    MAX_HINTS,
  }
}
