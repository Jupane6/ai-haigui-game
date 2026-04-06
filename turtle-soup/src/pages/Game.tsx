import { motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { askAI } from '../api'
import { pickRandomStory } from '../data/storyFilters'
import { PageVideoBackground } from '../components/PageVideoBackground'
import { stories } from '../data/stories'
import type { TGamePlaySettings, TGameRouteState, TMessage, TResultPayload, TStory } from '../types'
import { getHintText } from '../utils/gameHost'

const MAX_HINTS = 3

const defaultSettings: TGamePlaySettings = {
  difficulty: 'easy',
  category: '全部',
}

function difficultyLabel(d: TGamePlaySettings['difficulty']) {
  return d === 'easy' ? '简单' : d === 'medium' ? '进阶' : '烧脑'
}

function formatTime(totalSec: number) {
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 游戏主界面（路由：/game） */
export default function Game() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = location.state as TGameRouteState | null

  const settings: TGamePlaySettings = {
    difficulty: routeState?.difficulty ?? defaultSettings.difficulty,
    category: routeState?.category ?? defaultSettings.category,
  }

  const story: TStory = useMemo(() => {
    if (routeState?.story) return routeState.story
    return (
      pickRandomStory(stories, settings.difficulty, settings.category) ?? stories[0]!
    )
  }, [routeState?.story, settings.difficulty, settings.category])

  const [messages, setMessages] = useState<TMessage[]>([])
  const [input, setInput] = useState('')
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS)
  const [elapsed, setElapsed] = useState(0)
  const [askingAi, setAskingAi] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const [headerHeight, setHeaderHeight] = useState(224)
  /** 用户是否在列表底部附近；为 false 时不自动滚到底，便于回看历史 */
  const stickToBottomRef = useRef(true)
  /** 避免 Date.now() 碰撞导致 React key 重复、气泡“消失” */
  const messageSeqRef = useRef(0)
  const messagesRef = useRef<TMessage[]>([])
  const elapsedRef = useRef(0)

  const nextMessageId = useCallback(() => {
    messageSeqRef.current += 1
    return `msg-${messageSeqRef.current}`
  }, [])

  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const measure = () => setHeaderHeight(el.getBoundingClientRect().height)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [story.surface])

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    elapsedRef.current = elapsed
  }, [elapsed])

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const el = mainRef.current
    if (!el) return
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el
      const dist = scrollHeight - scrollTop - clientHeight
      stickToBottomRef.current = dist < 100
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = mainRef.current
    if (!el || !stickToBottomRef.current) return
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight
      })
    })
  }, [messages])

  const questionCount = useMemo(
    () => messages.filter((m) => m.role === 'user').length,
    [messages],
  )

  const goResult = useCallback(
    (result: 'solved' | 'gave_up') => {
      const payload: TResultPayload = {
        story,
        questionCount: messagesRef.current.filter((m) => m.role === 'user').length,
        elapsedSeconds: elapsedRef.current,
        difficulty: settings.difficulty,
        category: settings.category,
        result,
      }
      navigate('/result', { state: payload })
    },
    [navigate, story, settings],
  )

  const pushAssistant = useCallback(
    (answer: '是' | '否' | '无关', idSuffix: string) => {
      const msg: TMessage = {
        id: `${nextMessageId()}-a-${idSuffix}`,
        role: 'assistant',
        content: '',
        answer,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, msg])
    },
    [nextMessageId],
  )

  const pushUser = useCallback(
    (content: string) => {
      const msg: TMessage = {
        id: `${nextMessageId()}-u`,
        role: 'user',
        content,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, msg])
    },
    [nextMessageId],
  )

  const pushHintMessage = useCallback(
    (text: string) => {
      const msg: TMessage = {
        id: `${nextMessageId()}-h`,
        role: 'assistant',
        content: `提示：${text}`,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, msg])
    },
    [nextMessageId],
  )

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || askingAi) return
    setInput('')
    stickToBottomRef.current = true
    pushUser(text)
    setAskingAi(true)
    try {
      const { answer, solved } = await askAI(text, story)
      if (solved) {
        pushAssistant('是', 'win')
        window.setTimeout(() => goResult('solved'), 450)
        return
      }
      pushAssistant(answer, 'ai')
    } finally {
      setAskingAi(false)
    }
  }, [askingAi, input, pushUser, pushAssistant, story, goResult])

  const handleHint = () => {
    if (hintsLeft <= 0) return
    const round = MAX_HINTS - hintsLeft
    const line = getHintText(story, round)
    stickToBottomRef.current = true
    pushHintMessage(line)
    setHintsLeft((h) => h - 1)
  }

  const hintColorClass =
    hintsLeft >= 3
      ? 'text-accent-teal border-accent-teal/30'
      : hintsLeft === 2
        ? 'text-accent-gold border-accent-gold/35'
        : 'text-accent-red border-accent-red/35'

  const surfaceChars = useMemo(() => Array.from(story.surface), [story.surface])

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-black font-body">
      <PageVideoBackground variant="inner" />

      <header
        ref={headerRef}
        className="fixed left-0 right-0 top-0 z-30 border-b border-white/8 bg-bg-base/80 px-4 py-4 backdrop-blur-xl md:px-6"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 flex-1 rounded-lg border border-white/8 bg-white/4 p-6 backdrop-blur-xl">
            <p className="font-body text-xs tracking-widest text-accent-gold">汤面</p>
            <p className="mt-3 font-display text-base leading-relaxed text-text-primary">
              {surfaceChars.map((ch, i) => (
                <motion.span
                  key={`${i}-${ch}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: i * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </p>
          </div>
          <div className="flex shrink-0 gap-6 font-body text-xs text-text-muted md:flex-col md:items-end md:pt-1">
            <p>
              <span className="text-text-secondary">提问</span>{' '}
              <span className="font-display text-lg text-accent-gold">{questionCount}</span>{' '}
              <span className="text-text-secondary">次</span>
            </p>
            <p>
              <span className="text-text-secondary">用时</span>{' '}
              <span className="font-display text-lg text-accent-gold tabular-nums">
                {formatTime(elapsed)}
              </span>
            </p>
          </div>
        </div>
      </header>

      <main
        ref={mainRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="fixed inset-0 z-10 touch-pan-y overflow-y-auto overscroll-y-contain px-4 md:px-6"
        style={{
          paddingTop: headerHeight,
          paddingBottom: '11rem',
          scrollPaddingTop: headerHeight,
          scrollPaddingBottom: '11rem',
        }}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4 py-1">
          {messages.map((m) => {
            if (m.role === 'user') {
              return (
                <div key={m.id} className="flex justify-end">
                  <div className="ml-auto max-w-[88%] rounded-lg border border-accent-gold/20 bg-accent-gold/10 px-4 py-2.5 font-body text-sm text-text-primary">
                    {m.content}
                  </div>
                </div>
              )
            }

            if (m.answer) {
              const ans = m.answer
              const borderL =
                ans === '是'
                  ? 'border-l-2 border-accent-teal'
                  : ans === '否'
                    ? 'border-l-2 border-accent-red'
                    : 'border-l-2 border-white/20'
              const textC =
                ans === '是'
                  ? 'text-accent-teal'
                  : ans === '否'
                    ? 'text-accent-red'
                    : 'text-text-muted'
              return (
                <div key={m.id} className="flex justify-start">
                  <div
                    className={`mr-auto max-w-[88%] rounded-lg border border-white/8 bg-white/4 pl-3 pr-4 py-2.5 font-body ${borderL}`}
                  >
                    <p className={`text-base font-medium ${textC}`}>{ans}</p>
                  </div>
                </div>
              )
            }

            return (
              <div key={m.id} className="flex justify-start">
                <div className="mr-auto max-w-[88%] rounded-lg border border-white/8 bg-white/4 py-2.5 pl-3 pr-4 font-body text-sm text-text-secondary border-l-2 border-l-accent-gold/40">
                  {m.content}
                </div>
              </div>
            )
          })}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/8 bg-bg-base/90 p-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleHint}
              disabled={askingAi || hintsLeft <= 0}
              className={`shrink-0 rounded-md border px-3 py-2 font-body text-xs tracking-wide transition-opacity duration-300 disabled:opacity-35 ${hintColorClass} bg-transparent hover:opacity-90`}
            >
              提示 · {hintsLeft}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !askingAi && void handleSend()}
              disabled={askingAi}
              placeholder={askingAi ? '主持人思考中…' : '提问主持人...'}
              className="min-w-0 flex-1 rounded-md border border-white/8 bg-white/5 px-4 py-2.5 font-body text-sm text-text-primary outline-none transition-[border-color] duration-300 placeholder:text-text-muted focus:border-accent-gold/40 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => void handleSend()}
              disabled={askingAi}
              className="shrink-0 rounded-md border border-transparent px-3 py-2 font-body text-sm text-text-primary transition-colors duration-300 hover:text-accent-gold disabled:opacity-50"
            >
              {askingAi ? '…' : '发送'}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <p className="font-body text-[10px] text-text-muted">
              {story.title} · {difficultyLabel(settings.difficulty)}
              {settings.category !== '全部' ? ` · ${settings.category}` : ''}
            </p>
            <button
              type="button"
              onClick={() => goResult('gave_up')}
              className="font-body text-xs text-text-muted underline-offset-4 transition-colors hover:text-text-secondary"
            >
              放弃
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
