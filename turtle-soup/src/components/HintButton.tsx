interface HintButtonProps {
  hintsLeft: number
  onHint: () => void
  disabled?: boolean
}

/** 提示按钮 */
export default function HintButton({ hintsLeft, onHint, disabled }: HintButtonProps) {
  return (
    <button
      type="button"
      onClick={onHint}
      disabled={disabled || hintsLeft <= 0}
      className="rounded-md border border-white/8 px-4 py-2 text-xs tracking-wide text-text-secondary transition-colors hover:border-accent-gold/40 hover:text-accent-gold disabled:cursor-not-allowed disabled:opacity-40"
    >
      提示 · 剩余 {hintsLeft}
    </button>
  )
}
