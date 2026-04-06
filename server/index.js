const express = require('express')
const cors = require('cors')
const fetch = require('node-fetch')
require('dotenv').config()

const stories = require('./data/stories')

const app = express()
const PORT = Number(process.env.PORT) || 3001

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions'

// 允许 Vite 开发服务器跨域访问
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
)

app.use(express.json())

function buildAskPrompt(question, surface, bottom) {
  return `你是一个海龟汤推理游戏的主持人，风格神秘、克制。

当前题目的汤面（玩家已知）：
${surface}

当前题目的汤底（完整真相，严禁透露）：
${bottom}

游戏规则：
玩家会向你提问，你只能从以下三种回答中选一个：
1. "是"  ：玩家的判断与汤底一致
2. "否"  ：玩家的判断与汤底矛盾
3. "无关"：玩家的问题与汤底无关

注意事项：
1. 只输出"是"、"否"、"无关"三个字之一，禁止加任何解释
2. 绝对不能透露汤底内容，哪怕一个字
3. 如果玩家说出关键真相，回答"是，你已猜出真相"
4. 如果玩家乱打字或无意义，回答"无关"

玩家问：${question}
请回答：`
}

/** 规范化模型输出为前端可用的 answer 字符串（不含汤底） */
function parseModelAnswer(text) {
  const t = String(text || '')
    .trim()
    .replace(/^["'\s]+|["'\s]+$/g, '')
  if (!t) return '无关'
  if (/已猜出真相/.test(t)) return '是，你已猜出真相'
  if (/无关/.test(t)) return '无关'
  if (/^否/.test(t) || t === '否') return '否'
  if (/^是/.test(t) || t === '是') return '是'
  return '无关'
}

app.get('/api/test', (req, res) => {
  res.json({
    status: 'ok',
    message: '海龟汤后端服务正常运行',
    timestamp: new Date().toISOString(),
  })
})

app.post('/api/ask', async (req, res) => {
  const { question, storyId } = req.body || {}

  if (
    question == null ||
    storyId == null ||
    String(question).trim() === '' ||
    String(storyId).trim() === ''
  ) {
    return res.status(400).json({ error: '缺少必要参数' })
  }

  const q = String(question).trim()
  const sid = String(storyId).trim()
  const story = stories.find((s) => s.id === sid)

  if (!story) {
    return res.status(400).json({ error: '题目不存在' })
  }

  const { surface, bottom } = story
  const prompt = buildAskPrompt(q, surface, bottom)

  const apiKey = process.env.DEEPSEEK_API_KEY && String(process.env.DEEPSEEK_API_KEY).trim()

  try {
    if (!apiKey || apiKey === '你的Key填这里') {
      throw new Error('DEEPSEEK_API_KEY 未配置或为占位符')
    }

    const deepseekRes = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 48,
        temperature: 0.1,
      }),
    })

    if (!deepseekRes.ok) {
      const errBody = await deepseekRes.text().catch(() => '')
      throw new Error(`DeepSeek HTTP ${deepseekRes.status}: ${errBody}`)
    }

    const data = await deepseekRes.json()
    const content = data.choices?.[0]?.message?.content
    const answer = parseModelAnswer(typeof content === 'string' ? content : '')

    // 仅返回 answer，绝不返回 bottom 或完整 story
    return res.json({ answer })
  } catch (err) {
    console.error('[POST /api/ask] DeepSeek 调用失败:', err)
    return res.json({ answer: '系统有误' })
  }
})

app.listen(PORT, () => {
  console.log(`海龟汤后端服务正常运行，端口 ${PORT}`)
  console.log(`健康检查: http://localhost:${PORT}/api/test`)
})
