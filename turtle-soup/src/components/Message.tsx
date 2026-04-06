import type { TMessage as TMessageModel } from '../types'

interface MessageProps {
  message: TMessageModel
}

/** 单条对话气泡 */
export default function Message({ message }: MessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-md border border-white/8 px-4 py-2 font-body text-sm ${
          isUser
            ? 'bg-white/6 text-text-primary'
            : 'bg-bg-deep/80 text-text-secondary'
        }`}
      >
        <p className="text-text-primary">{message.content}</p>
        {message.answer ? (
          <p className="mt-1 font-medium text-accent-gold">{message.answer}</p>
        ) : null}
      </div>
    </div>
  )
}
