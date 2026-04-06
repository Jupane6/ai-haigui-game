import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageVideoBackground } from '../components/PageVideoBackground'
import { pickRandomStory } from '../data/storyFilters'
import { stories } from '../data/stories'
import type { TGamePlaySettings, TGameRouteState } from '../types'

const DIFFICULTIES: {
  id: TGamePlaySettings['difficulty']
  title: string
  desc: string
  tag: string
  tagClass: string
}[] = [
  {
    id: 'easy',
    title: '简单',
    desc: '适合第一次玩',
    tag: '入门',
    tagClass: 'border-accent-teal/40 text-accent-teal',
  },
  {
    id: 'medium',
    title: '进阶',
    desc: '需要一些推理经验',
    tag: '熟手',
    tagClass: 'border-accent-gold/45 text-accent-gold',
  },
  {
    id: 'hard',
    title: '烧脑',
    desc: '高难度，挑战极限',
    tag: '极限',
    tagClass: 'border-accent-red/45 text-accent-red',
  },
]

const CATEGORIES: TGamePlaySettings['category'][] = [
  '全部',
  '悬疑',
  '推理',
  '猎奇',
  '温情',
]

const CTA_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-md border border-white/20 bg-transparent px-8 py-3 font-body text-sm tracking-wide text-text-primary transition-[background-color,color,border-color,opacity] duration-300 ease-out hover:border-transparent hover:bg-text-primary hover:text-bg-base disabled:pointer-events-none disabled:opacity-40 disabled:hover:border-white/20 disabled:hover:bg-transparent disabled:hover:text-text-primary'

/** 难度选择页（路由：/select） */
export default function Select() {
  const navigate = useNavigate()
  const [difficulty, setDifficulty] = useState<TGamePlaySettings['difficulty'] | null>(null)
  const [category, setCategory] = useState<TGamePlaySettings['category']>('全部')
  const [poolHint, setPoolHint] = useState<string | null>(null)

  const startGame = () => {
    if (!difficulty) return
    const story = pickRandomStory(stories, difficulty, category)
    if (!story) {
      setPoolHint('当前难度与分类下暂无题目，请更换分类或难度后再试。')
      return
    }
    setPoolHint(null)
    const state: TGameRouteState = { difficulty, category, story }
    navigate('/game', { state })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <PageVideoBackground variant="inner" />

      <Link
        to="/rules"
        className="absolute left-6 top-8 z-20 font-body text-xs text-text-muted transition-colors duration-300 hover:text-text-secondary md:left-10 md:top-10"
      >
        ← 返回
      </Link>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col px-6 pb-28 pt-20 md:px-10">
        <h1 className="text-center font-display text-sm tracking-widest text-accent-gold">选择难度</h1>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center sm:gap-6">
          {DIFFICULTIES.map((d) => {
            const selected = difficulty === d.id
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDifficulty(d.id)
                  setPoolHint(null)
                }}
                className={[
                  'w-full rounded-lg border bg-white/4 p-8 text-left transition-[border-color] duration-300 sm:max-w-[200px] sm:flex-1',
                  selected
                    ? 'border-accent-gold'
                    : 'border-white/8 hover:border-accent-gold/40',
                ].join(' ')}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg text-text-primary">{d.title}</span>
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-body text-[10px] tracking-wide ${d.tagClass}`}
                  >
                    {d.tag}
                  </span>
                </div>
                <p className="mt-3 font-body text-xs leading-relaxed text-text-secondary">{d.desc}</p>
              </button>
            )
          })}
        </div>

        <div className="mt-12">
          <p className="mb-3 text-center font-body text-xs text-text-muted">分类</p>
          <div className="-mx-2 flex gap-2 overflow-x-auto pb-2 pt-1">
            {CATEGORIES.map((c) => {
              const active = category === c
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCategory(c)
                    setPoolHint(null)
                  }}
                  className={[
                    'shrink-0 rounded-md border px-4 py-2 font-body text-xs tracking-wide transition-colors duration-300',
                    active
                      ? 'border-accent-gold/40 bg-accent-gold/20 text-text-primary'
                      : 'border-white/8 bg-transparent text-text-secondary hover:border-white/15',
                  ].join(' ')}
                >
                  {c}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-auto flex flex-col items-center gap-3 pt-12">
          {poolHint ? (
            <p className="max-w-md text-center font-body text-xs text-accent-red">{poolHint}</p>
          ) : null}
          <button type="button" disabled={!difficulty} onClick={startGame} className={CTA_CLASS}>
            开始游戏 →
          </button>
        </div>
      </div>
    </div>
  )
}
