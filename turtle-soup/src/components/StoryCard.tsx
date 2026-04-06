import type { TStory } from '../types'

interface StoryCardProps {
  story: TStory
}

/** 汤面展示卡片 */
export default function StoryCard({ story }: StoryCardProps) {
  return (
    <div className="rounded-lg border border-white/8 bg-bg-card p-6 backdrop-blur-xl font-display text-text-primary md:p-8">
      <p className="text-xs tracking-widest text-text-muted">{story.title}</p>
      <p className="mt-4 leading-relaxed">{story.surface}</p>
    </div>
  )
}
