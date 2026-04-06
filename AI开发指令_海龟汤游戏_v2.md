# AI 海龟汤游戏 · 开发指令
**版本 v2.0 · 适用工具：Cursor**

---

## 一、项目概述

这是一个 AI 驱动的海龟汤推理游戏网站。
玩家通过提问，AI 只回答"是/否/无关"，逐步还原谜底真相。

技术栈：
- 前端：React + TypeScript + Vite
- 样式：Tailwind CSS（自定义设计系统）
- 路由：react-router-dom
- 动画：Framer Motion
- AI 主持人：DeepSeek API
- API 中转：Cloudflare Workers（保护 API Key 安全）
- 背景素材：AI 生成的宇宙+玉碗视频，托管于 GitHub

---

## 二、审美标准（最高优先级）

**这是所有开发决策的第一原则：每一个界面都必须像顶级产品的官网，而不是普通的学生作业。**

参考标杆：
- 视觉冲击力参考 hatom.com
- 极简克制参考 linear.app
- 高端商业感参考 stripe.com

### 禁止出现的设计（hard no）
- 禁止紫色渐变白色背景——这是最常见的 AI 生成审美垃圾
- 禁止彩虹渐变按钮
- 禁止圆角过大（Tailwind 只用 rounded-sm/rounded/rounded-lg，不超过 12px）
- 禁止堆砌过多元素，留白是高级感的核心
- 禁止使用默认 sans-serif 字体，必须使用 Noto Serif SC / Noto Sans SC
- 禁止所有元素居中对齐的对称布局——适当不对称才有设计感
- 禁止亮色背景，整个网站必须是深色系

### 必须坚守的设计原则
- 克制即高级：宁可少，不要多
- 留白是设计的一部分，不是空白
- 每个页面只有一个视觉焦点
- 动效要慢、要克制，快速弹跳动画一律不用
- 颜色不超过三种：主色 + 强调色 + 文字色

---

## 三、设计系统（Tailwind 配置）

所有颜色、字体在 `tailwind.config.js` 中统一定义，写组件时直接使用类名。

### 颜色类名对照

```
背景：
bg-bg-deep     → #050508（最深背景）
bg-bg-base     → #0a0a0f（主背景）
bg-bg-card     → rgba(255,255,255,0.04)（毛玻璃卡片）

文字：
text-text-primary   → #f0ece4（主文字）
text-text-secondary → rgba(240,236,228,0.55)（次文字）
text-text-muted     → rgba(240,236,228,0.30)（辅助文字）

强调色：
text-accent-gold  → #c9a84c（暗金，标题/按钮）
text-accent-teal  → #2dd4bf（青绿，AI回答"是"）
text-accent-red   → #f87171（柔红，AI回答"否"）

边框：
border-white/8    → 极细白色边框（默认）
border-accent-gold/40 → hover 时金色边框
```

### 字体类名

```
font-display  → Noto Serif SC（标题、汤面内容）
font-body     → Noto Sans SC（正文、对话气泡）
```

### 间距规范

```
统一使用 Tailwind 的 8px 倍数：
p-2 = 8px，p-4 = 16px，p-6 = 24px
p-12 = 48px，p-20 = 80px，p-30 = 120px
```

### 圆角规范

```
rounded-sm  → 4px（标签、徽章）
rounded     → 8px（卡片、按钮）
rounded-lg  → 12px（大卡片，不超过这个值）
```

---

## 四、代码规范

### 4.1 命名规范

```typescript
// 组件名：PascalCase（大驼峰）
const ChatBox = () => {}
const StoryCard = () => {}

// 函数名：camelCase，动词开头
const handleSendQuestion = () => {}
const fetchAIAnswer = async () => {}

// 常量：UPPER_SNAKE_CASE
const MAX_HINTS = 3
const DEFAULT_TEMPERATURE = 0.1

// TypeScript 类型：T 开头
type TStory = {}
type TMessage = {}
type TGameSession = {}
```

### 4.2 组件写法规范

```typescript
// ✅ 正确：函数式组件 + TypeScript 类型
interface Props {
  story: TStory;
  onAnswer: (answer: string) => void;
}

const StoryCard = ({ story, onAnswer }: Props) => {
  return (
    <div className="bg-bg-card border border-white/8 rounded-lg p-12
                    backdrop-blur-xl font-display text-text-primary">
      {story.surface}
    </div>
  );
};

export default StoryCard;

// ❌ 错误：不要用 class 组件，不要省略类型
```

### 4.3 注释规范

```typescript
// ── 每个功能块必须有中文注释 ──────────────────
const useGame = () => {
  // 当前游戏题目
  const [story, setStory] = useState<TStory | null>(null);

  // 对话记录列表
  const [messages, setMessages] = useState<TMessage[]>([]);

  // 剩余提示次数
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
};
```

### 4.4 Tailwind 写法规范

```typescript
// ✅ 正确：用设计系统里的自定义类名
<div className="bg-bg-base text-accent-gold font-display">

// ✅ 正确：毛玻璃卡片的标准写法
<div className="bg-white/4 border border-white/8 backdrop-blur-xl rounded-lg">

// ❌ 错误：不要用内联 style 写颜色（除非 Tailwind 无法实现）
<div style={{ backgroundColor: '#0a0a0f' }}>

// ❌ 错误：不要用亮色背景
<div className="bg-white bg-gray-100 bg-blue-500">
```

---

## 五、页面规范

### 5.1 封面页（Home.tsx）

```
布局：
- 全屏视频背景（<video> 标签，object-fit: cover）
- 上下各一层渐变蒙版，用 Tailwind 渐变类实现
- 内容区垂直居中偏上

必须包含的元素：
- 左上角品牌 logo"海龟汤"，text-xs tracking-widest text-text-muted
- 主标题"海龟汤"，font-display，text-8xl，tracking-wider
- 英文副标"LATERAL THINKING PUZZLE"，text-xs tracking-[0.25em] text-text-muted
- slogan："每一个谜题，都藏着你想不到的真相"，text-text-secondary
- 透明边框按钮"开始挑战 →"
- 右下角静音切换按钮（极小，半透明）
- 底部居中向下箭头，Framer Motion 上下浮动

按钮样式（Tailwind）：
- 默认：border border-white/8 text-text-primary bg-transparent px-8 py-3 tracking-wide
- hover：bg-text-primary text-bg-deep transition-all duration-300

鼠标视差（JavaScript）：
- 视频固定不动
- 碗图层：最多偏移 15px
- 文字层：最多偏移 5px
- 用 useRef + addEventListener('mousemove') 实现
```

### 5.2 规则介绍页（Rules.tsx）

```
进场动画（Framer Motion）：
- rotateY: 0 → 180deg
- duration: 1.2s
- ease: [0.645, 0.045, 0.355, 1.000]

卡片样式（Tailwind）：
- bg-white/4 border border-white/8 backdrop-blur-xl rounded-lg p-12
- max-w-lg mx-auto

规则条目：
- 序号：text-[11px] text-accent-gold tracking-widest
- 规则文字：text-base text-text-primary
- 分隔线：border-t border-white/8
- Framer Motion stagger 依次淡入上移
```

### 5.3 游戏主界面（Game.tsx）

```
布局（Tailwind flex + fixed）：
- 顶部汤面区：fixed top-0，毛玻璃卡片
- 中部对话流：overflow-y-auto，flex-1
- 底部输入框：fixed bottom-0

对话气泡样式：
- 玩家：ml-auto bg-accent-gold/10 border border-accent-gold/20 rounded-lg
- AI：mr-auto bg-white/4 border border-white/8 rounded-lg

AI 回答标识：
- "是"：text-accent-teal，左侧 border-l-2 border-accent-teal
- "否"：text-accent-red，左侧 border-l-2 border-accent-red，Framer Motion shake
- "无关"：text-text-muted，左侧 border-l-2 border-white/20

输入框：
- bg-white/5 border border-white/8 rounded focus:border-accent-gold/40
- placeholder: text-text-muted

提示按钮（fixed 悬浮）：
- 3次：text-green-400
- 2次：text-yellow-400
- 1次：text-red-400
```

### 5.4 揭晓页（Result.tsx）

```
背景蒙版最深：bg-bg-deep/88

内容：
- 标题"真相"：font-display text-accent-gold，Framer Motion 打字机出现
- 汤底内容：leading-loose，Framer Motion 逐段淡入
- 数据统计：text-text-muted，border-t border-white/8 分隔
- 两个按钮：
  "再来一局"→ 主按钮（描边样式）
  "分享结果"→ text-text-secondary underline
```

---

## 六、动效规范（Framer Motion）

```typescript
// 标准淡入上移（页面元素入场）
const fadeInUp = {
  initial:  { opacity: 0, y: 20 },
  animate:  { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
}

// 消息气泡滑入
const messageSlide = {
  initial:  { opacity: 0, y: 12 },
  animate:  { opacity: 1, y: 0 },
  transition: { duration: 0.25 }
}

// "否"回答震动
const shakeAnimation = {
  animate: { x: [-4, 4, -4, 4, 0] },
  transition: { duration: 0.4 }
}

// 所有动效原则：
// - 只用 opacity 和 transform（性能最好）
// - 禁止动画 width/height/margin（触发重排，卡顿）
// - 过渡时长：hover 0.2s，消息 0.25s，入场 0.6s，页面切换 1.2s
```

---

## 七、AI 接入规范

### DeepSeek API 调用

```typescript
// src/hooks/useGame.ts
const fetchAnswer = async (
  question: string,
  story: TStory
): Promise<'是' | '否' | '无关'> => {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      surface: story.surface,
      bottom: story.bottom,
    }),
  });
  const data = await res.json();
  return data.answer;
};
```

### Prompt 模板

```
你是一个海龟汤推理游戏的主持人，风格神秘、克制。

当前题目的汤面（玩家已知）：
{surface}

当前题目的汤底（完整真相，严禁透露）：
{bottom}

游戏规则：
玩家会向你提问，你只能从以下三种回答中选一个：
1. "是"  ：玩家的判断与汤底一致
2. "否"  ：玩家的判断与汤底矛盾
3. "无关"：玩家的问题与汤底无关

注意事项：
1. 严格根据汤底内容判断，不要自己推理或脑补
2. 只输出"是"、"否"、"无关"三个字之一，禁止加任何解释
3. 绝对不能透露汤底内容，哪怕一个字
4. 如果玩家完整说出了汤底关键真相，回答"是，你已猜出真相"
5. 如果玩家乱打字或问题无意义，回答"无关"

玩家问：{question}
请回答：
```

### API Key 安全铁律

```
⚠️ API Key 禁止出现在任何 React 组件或前端代码中

正确架构：
React 前端 → Cloudflare Workers（Key 存环境变量）→ DeepSeek API

环境变量在 Cloudflare Workers 控制台设置：
变量名：DEEPSEEK_API_KEY
值：你的 DeepSeek API Key
```

---

## 八、开发检查清单

每次让 Cursor 生成代码后，对照以下清单检查：

**视觉检查**
- [ ] 背景是否是深色（bg-bg-base 或更深）
- [ ] 字体是否是 font-display / font-body
- [ ] 是否有任何亮色背景类（bg-white、bg-gray-100 等，如有立刻删除）
- [ ] 留白是否足够，Tailwind 间距是否用的 p-12 以上的大值
- [ ] 按钮是否是透明描边样式（border + bg-transparent）
- [ ] 圆角是否超过 rounded-lg（12px）

**功能检查**
- [ ] API Key 是否暴露在任何组件里（如有立刻删除）
- [ ] AI 回答是否只有"是/否/无关"三种
- [ ] 视频是否设置了 autoplay muted loop playsinline
- [ ] 鼠标视差偏移是否克制（不超过 15px）
- [ ] 所有动画是否只用 Framer Motion 的 opacity 和 transform

**代码检查**
- [ ] 组件名是否是 PascalCase
- [ ] 类型是否以 T 开头（TStory、TMessage）
- [ ] 每个功能块是否有中文注释
- [ ] 是否有内联 style 写颜色（应改为 Tailwind 类名）

**体验检查**
- [ ] 手机端是否正常显示（用 Tailwind 响应式前缀检查）
- [ ] 打字机效果是否流畅（每字 80ms）
- [ ] 消息气泡是否正确区分左右对齐
- [ ] 页面切换动画是否平滑

---

## 九、常见问题处理

**AI 回答不止三个字怎么办？**
DeepSeek 调用时设置 `max_tokens: 20`，同时在 Prompt 末尾加：
`你的回答只能是"是"、"否"、"无关"三个字之一，不超过 10 个字。`

**视频背景在手机上不自动播放怎么办？**
`<video autoPlay muted loop playsInline>` 四个属性缺一不可。

**毛玻璃效果（backdrop-blur）不显示怎么办？**
父元素必须有背景色，检查是否设置了 `bg-white/4` 或类似值。

**字体不生效怎么办？**
在 `index.css` 最顶部确认引入了 Google Fonts，并在 `tailwind.config.js` 中配置了 fontFamily。

**Framer Motion 动画卡顿怎么办？**
检查是否动画了 width/height/margin，改为只动 transform 和 opacity。

---

*海龟汤游戏专属开发指令 v2.0 · 2026年4月*
