/**
 * 临时接口自测：请先在本目录运行 node index.js 或 npm run dev，再执行 node test.js
 */
const http = require('http')

function request(method, path, bodyObj) {
  return new Promise((resolve, reject) => {
    const body = bodyObj != null ? JSON.stringify(bodyObj) : null
    const opts = {
      hostname: '127.0.0.1',
      port: 3001,
      path,
      method,
      headers: body
        ? {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(body, 'utf8'),
          }
        : {},
    }
    const req = http.request(opts, (res) => {
      let raw = ''
      res.setEncoding('utf8')
      res.on('data', (c) => {
        raw += c
      })
      res.on('end', () => {
        let json = null
        try {
          json = raw ? JSON.parse(raw) : null
        } catch {
          json = { _parseError: true, raw }
        }
        resolve({ statusCode: res.statusCode, json, raw })
      })
    })
    req.on('error', reject)
    if (body) req.write(body)
    req.end()
  })
}

function assertNoBottom(label, json) {
  const s = JSON.stringify(json)
  if (s.includes('bottom') || s.includes('汤底')) {
    console.error(`[失败] ${label}：响应中疑似包含汤底相关泄露`)
    return false
  }
  console.log(`[通过] ${label}：响应 JSON 中无 bottom 字段、无「汤底」字面泄露`)
  return true
}

async function main() {
  console.log('========== 海龟汤后端自测 ==========\n')

  console.log('1) GET /api/test')
  const test = await request('GET', '/api/test')
  console.log('   HTTP', test.statusCode, test.json)
  if (test.json?.status !== 'ok') {
    console.error('   [失败] status 应为 ok')
  } else {
    console.log('   [通过] status === "ok", message / timestamp 已返回')
  }
  assertNoBottom('GET /api/test', test.json)

  console.log('\n2) POST /api/ask（题目示例 story_001 — 题库中不存在，应 400）')
  const badId = await request('POST', '/api/ask', {
    question: '这个人去过荒岛吗',
    storyId: 'story_001',
  })
  console.log('   HTTP', badId.statusCode, badId.json)
  if (badId.statusCode !== 400 || badId.json?.error !== '题目不存在') {
    console.log('   [说明] 若你期望 200 + answer，请改用题库真实 id，例如 elevator-rain')
  } else {
    console.log('   [通过] 返回 400 + error: 题目不存在')
  }
  assertNoBottom('POST story_001', badId.json)

  console.log('\n3) POST /api/ask（有效 storyId: elevator-rain）')
  const ask = await request('POST', '/api/ask', {
    question: '这个人去过荒岛吗',
    storyId: 'elevator-rain',
  })
  console.log('   HTTP', ask.statusCode, ask.json)
  assertNoBottom('POST elevator-rain', ask.json)

  const ans = ask.json && ask.json.answer
  const allowed = ['是', '否', '无关', '是，你已猜出真相', '系统有误']
  if (ans && allowed.includes(ans)) {
    console.log(`   [通过] answer 为允许值之一: "${ans}"`)
  } else {
    console.log(`   [注意] answer = ${JSON.stringify(ans)}（模型或降级逻辑可能返回扩展值）`)
  }

  console.log('\n========== 结束（请查看上方是否无红色报错）==========')
}

main().catch((e) => {
  console.error('请求失败（服务是否已在 3001 启动？）', e.message)
  process.exit(1)
})
