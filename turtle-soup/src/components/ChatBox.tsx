import type { ReactNode } from 'react'

interface ChatBoxProps {
  children: ReactNode
  className?: string
}

/** 对话框容器 */
export default function ChatBox({ children, className = '' }: ChatBoxProps) {
  return (
    <div
      className={`flex flex-1 flex-col gap-4 overflow-y-auto rounded-lg border border-white/8 bg-bg-card p-4 backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  )
}
