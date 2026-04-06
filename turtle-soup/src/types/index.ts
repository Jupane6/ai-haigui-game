/** 一道海龟汤题目 */
export type TStory = {
  id: string
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  category: '悬疑' | '推理' | '猎奇' | '温情'
  surface: string
  bottom: string
}

/** 单条对话消息 */
export type TMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  answer?: '是' | '否' | '无关'
  timestamp: number
}

/** 一局游戏记录 */
export type TGameSession = {
  storyId: string
  startTime: number
  endTime?: number
  questionCount: number
  result?: 'solved' | 'gave_up'
  messages: TMessage[]
}

/** /select 中选择的难度与分类 */
export type TGamePlaySettings = {
  difficulty: 'easy' | 'medium' | 'hard'
  category: '全部' | TStory['category']
}

/** /select → /game 路由 state（含抽中的题目） */
export type TGameRouteState = TGamePlaySettings & {
  story: TStory
}

/** /game → /result 传入的本局结算数据 */
export type TResultPayload = {
  story: TStory
  questionCount: number
  elapsedSeconds: number
  difficulty: 'easy' | 'medium' | 'hard'
  category: '全部' | TStory['category']
  result: 'solved' | 'gave_up'
}
