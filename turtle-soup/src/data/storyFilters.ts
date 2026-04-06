import type { TGamePlaySettings, TStory } from '../types'

/** 按难度 + 分类筛选题库（分类为「全部」时不限分类） */
export function filterStories(
  list: readonly TStory[],
  difficulty: TGamePlaySettings['difficulty'],
  category: TGamePlaySettings['category'],
): TStory[] {
  return list.filter((s) => {
    if (s.difficulty !== difficulty) return false
    if (category !== '全部' && s.category !== category) return false
    return true
  })
}

/** 从符合条件的题目中随机抽取一道；无题时返回 undefined */
export function pickRandomStory(
  list: readonly TStory[],
  difficulty: TGamePlaySettings['difficulty'],
  category: TGamePlaySettings['category'],
): TStory | undefined {
  const pool = filterStories(list, difficulty, category)
  if (pool.length === 0) return undefined
  return pool[Math.floor(Math.random() * pool.length)]
}
