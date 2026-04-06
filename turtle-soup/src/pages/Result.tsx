import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PageVideoBackground } from '../components/PageVideoBackground'
import { stories } from '../data/stories'
import type { TResultPayload } from '../types'

const TITLE = '真相大白'

const defaultPayload: TResultPayload = {
  story: stories[0]!,
  questionCount: 0,
  elapsedSeconds: 0,
  difficulty: 'easy',
  category: '全部',
  result: 'gave_up',
}

function difficultyLabel(d: TResultPayload['difficulty']) {
  return d === 'easy' ? '简单' : d === 'medium' ? '进阶' : '烧脑'
}

function formatTime(totalSec: number) {
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 揭晓页（路由：/result） */
export default function Result() {
  const location = useLocation()
  const data = (location.state as TResultPayload | null) ?? defaultPayload

  const bottomParagraphs = useMemo(() => {
    const b = data.story.bottom.trim()
    const chunks = b
      .split('。')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s.endsWith('。') ? s : `${s}。`))
    return chunks.length ? chunks : [b]
  }, [data.story.bottom])

  const titleChars = useMemo(() => Array.from(TITLE), [])

  return (
    <div className="relative min-h-screen overflow-hidden bg-black font-body">
      <PageVideoBackground variant="inner" />

      <div className="relative z-10 mx-auto max-w-2xl px-6 py-16 md:px-8 md:py-20">
        <h1 className="font-display text-3xl text-accent-gold md:text-4xl">
          {titleChars.map((ch, i) => (
            <motion.span
              key={`${i}-${ch}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.25,
                delay: i * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <div className="mt-12">
          <p className="text-center font-body text-xs tracking-widest text-text-muted">——真相——</p>

          <div className="mt-8 space-y-4">
            {bottomParagraphs.map((para, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.35 + i * 0.3,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-display text-lg leading-loose text-text-primary"
              >
                {para}
              </motion.p>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 border-t border-white/8 pt-8"
        >
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="font-display text-2xl text-accent-gold tabular-nums">
                {data.questionCount}
              </p>
              <p className="mt-1 font-body text-xs text-text-muted">提问次数</p>
            </div>
            <div>
              <p className="font-display text-2xl text-accent-gold tabular-nums">
                {formatTime(data.elapsedSeconds)}
              </p>
              <p className="mt-1 font-body text-xs text-text-muted">用时</p>
            </div>
            <div>
              <p className="font-display text-2xl text-accent-gold">{difficultyLabel(data.difficulty)}</p>
              <p className="mt-1 font-body text-xs text-text-muted">难度</p>
            </div>
          </div>
          {data.category !== '全部' ? (
            <p className="mt-4 text-center font-body text-xs text-text-muted">
              分类 · {data.category}
            </p>
          ) : null}
          <p className="mt-2 text-center font-body text-xs text-text-muted">
            {data.result === 'solved' ? '本局：猜中汤底' : '本局：已放弃'}
          </p>
        </motion.div>

        <div className="mt-12 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-center">
          <Link
            to="/select"
            className="inline-flex items-center justify-center rounded-md border border-white/20 bg-transparent px-8 py-3 text-center font-body text-sm tracking-wide text-text-primary transition-[background-color,color,border-color] duration-300 ease-out hover:border-transparent hover:bg-text-primary hover:text-bg-base"
          >
            再来一局 →
          </Link>
          <Link
            to="/"
            className="text-center font-body text-sm text-text-muted underline decoration-white/20 underline-offset-4 transition-colors hover:text-text-secondary"
          >
            返回首页
          </Link>
        </div>
      </div>
    </div>
  )
}
