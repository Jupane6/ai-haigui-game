// 开发环境：Vite 将 /api/* 代理到 localhost:3001（见 vite.config.ts）。
// 生产环境需将前后端同域部署或配置反向代理，否则需改为完整 API 地址。

import type { TStory } from './types'

const ASK_URL = '/api/ask'

const VALID_ANSWERS = new Set(['是', '否', '无关'])

export type AskAIResult = {
  answer: '是' | '否' | '无关'
  /** 模型判定玩家已猜出汤底 */
  solved: boolean
}

function parseAskResponse(raw: unknown): AskAIResult {
  if (typeof raw !== 'string') {
    console.error('[askAI] 异常 answer（非字符串）:', raw)
    return { answer: '无关', solved: false }
  }
  const t = raw.trim()
  if (t === '系统有误') return { answer: '无关', solved: false }

  const solved = t === '是，你已猜出真相' || /已猜出真相/.test(t)
  if (VALID_ANSWERS.has(t)) return { answer: t as '是' | '否' | '无关', solved: false }
  if (solved) return { answer: '是', solved: true }
  if (t === '否' || /^否/.test(t)) return { answer: '否', solved: false }
  if (t === '是' || /^是/.test(t)) return { answer: '是', solved: false }
  if (/无关/.test(t)) return { answer: '无关', solved: false }

  console.error('[askAI] 无法解析的 answer:', t)
  return { answer: '无关', solved: false }
}

export async function askAI(question: string, story: TStory): Promise<AskAIResult> {
  try {
    const res = await fetch(ASK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        storyId: story.id,
      }),
    })

    const data = (await res.json()) as { answer?: unknown; error?: string }

    if (!res.ok) {
      console.error('[askAI] 后端错误', res.status, data)
      return { answer: '无关', solved: false }
    }

    return parseAskResponse(data.answer)
  } catch (err) {
    console.error('[askAI] 请求失败（请确认 server 已启动：cd server && npm start）', err)
    return { answer: '无关', solved: false }
  }
}
