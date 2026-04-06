import type { TStory } from '../types'

/** 模拟主持人：随机 是 / 否 / 无关 */
export function mockHostAnswer(): '是' | '否' | '无关' {
  const pool = ['是', '否', '无关'] as const
  return pool[Math.floor(Math.random() * pool.length)]
}

/**
 * 粗略判断玩家是否在提问中说出了关键真相（用于本地测试，后续由 AI 判定）
 */
export function checkUserRevealedTruth(question: string, bottom: string): boolean {
  const q = question.trim()
  if (q.length < 8) return false

  const parts = bottom.split(/[，。、；！？\s]+/).filter((p) => p.length >= 3)
  const hits = parts.filter((p) => q.includes(p))

  if (hits.length >= 2) return true
  if (hits.length >= 1 && /汤底|真相|我猜出来了|谜底/.test(q)) return true

  return false
}

const HINTS_BY_ID: Record<string, string[]> = {
  'elevator-rain': [
    '注意：他独自上楼时往往到不了家门楼层。',
    '雨天和有人时，他可以「够到」更高的按钮。',
    '谜底往往和「按不到」与「借助外物」有关。',
  ],
  'easy-bar-water': [
    '他并不是真的想喝水解渴。',
    '酒保的举动对他来说可能是一种「治疗」。',
    '想想突然受惊时，身体会有什么本能反应。',
  ],
  'easy-door-paper': [
    '纸条未必来自成年人。',
    '没有字的纸条，有时是孩子在玩。',
    '从「恶作剧」或「模仿大人」的角度想一想。',
  ],
  'medium-window-wave': [
    '对面的人未必在朝你看。',
    '高层窗户上的动作，有时是家务引起的。',
    '把「挥手」理解成别的手臂轨迹试试。',
  ],
  'medium-glass-wall': [
    '空房间不等于没有障碍物。',
    '透明的东西在特定光线下会「消失」。',
    '想想全玻璃隔断在展厅里的用途。',
  ],
}

/** 按题目 id 或难度给出提示（本地占位，与 AI 提示可并存） */
export function getHintText(story: TStory, index: number): string {
  const specific = HINTS_BY_ID[story.id]
  if (specific?.length) {
    return specific[Math.min(index, specific.length - 1)]!
  }
  const byDiff: Record<TStory['difficulty'], string[]> = {
    easy: [
      '先标出汤面里「反常」与「平常」各是什么。',
      '把问题拆小：时间、地点、人物能力各有没有漏洞。',
      '真相常常藏在被忽略的日常细节里。',
    ],
    medium: [
      '有没有「看起来很关键其实误导」的信息？',
      '试试反向假设：如果常见解释全错呢？',
      '横向联想：同一现象还有哪些冷门成因。',
    ],
    hard: [
      '列出全部矛盾点，再找能一次解释它们的假说。',
      '物理规律、心理盲区、信息不完整，哪一类更像突破口？',
      '最违反直觉的那条线索，往往值得盯紧。',
    ],
  }
  const pool = byDiff[story.difficulty]
  return pool[Math.min(index, pool.length - 1)]!
}
