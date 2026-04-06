import { Link } from 'react-router-dom'
import type { TStory } from '../types'

interface GameCardProps {
  story: TStory
  className?: string
}

const DIFFICULTY_META: Record<
  TStory['difficulty'],
  { label: string; badgeClass: string }
> = {
  easy: {
    label: '简单',
    badgeClass: 'border-accent-teal/35 text-accent-teal',
  },
  medium: {
    label: '进阶',
    badgeClass: 'border-accent-gold/45 text-accent-gold',
  },
  hard: {
    label: '烧脑',
    badgeClass: 'border-accent-red/45 text-accent-red',
  },
}

/**
 * 海龟汤题目卡片：标题（Noto Serif SC）+ 难度 / 分类标签，毛玻璃 + 透明描边
 */
export default function GameCard({ story, className = '' }: GameCardProps) {
  const { label: difficultyLabel, badgeClass } = DIFFICULTY_META[story.difficulty]

  return (
    <Link
      to="/game"
      state={{ story }}
      className={[
        'group block rounded-lg border border-white/8 bg-bg-card p-6 backdrop-blur-xl',
        'transition-[border-color,transform] duration-300 ease-out',
        'hover:border-accent-gold/40 hover:-translate-y-[2px]',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold/40',
        className,
      ].join(' ')}
    >
      <h3 className="font-display text-lg leading-snug text-text-primary pr-2 transition-colors duration-300 group-hover:text-accent-gold">
        {story.title}
      </h3>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-sm border px-2 py-0.5 font-body text-[11px] tracking-wider ${badgeClass}`}
          aria-label={`难度：${difficultyLabel}`}
        >
          {difficultyLabel}
        </span>
        <span
          className="rounded-sm border border-white/8 bg-transparent px-2 py-0.5 font-body text-[11px] tracking-wide text-text-secondary"
          aria-label={`分类：${story.category}`}
        >
          {story.category}
        </span>
      </div>
    </Link>
  )
}
