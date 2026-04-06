import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { PageVideoBackground } from '../components/PageVideoBackground'

const RULE_EASE = [0.16, 1, 0.3, 1] as const

const RULES: { no: string; text: string }[] = [
  { no: '01', text: '主持人讲述一个神秘的汤面故事' },
  { no: '02', text: '玩家通过提问逐步还原真相' },
  { no: '03', text: '主持人只能回答 是 / 否 / 无关' },
  { no: '04', text: '最先猜出汤底真相的人获胜' },
]

const ctaButtonClass =
  'inline-flex items-center gap-2 rounded-md border border-white/20 bg-transparent px-6 py-3 font-body text-sm tracking-wide text-text-primary transition-[background-color,color,border-color] duration-300 ease-out hover:border-transparent hover:bg-text-primary hover:text-bg-base'

/** 规则介绍页（路由：/rules） */
export default function Rules() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <PageVideoBackground variant="inner" />

      <Link
        to="/"
        className="absolute left-6 top-8 z-20 font-body text-xs text-text-muted transition-colors duration-300 hover:text-text-secondary md:left-10 md:top-10"
      >
        ← 返回
      </Link>

      <div className="relative z-10 flex min-h-screen flex-col justify-center px-6 py-20 md:px-8">
        <div className="mx-auto w-full max-w-lg">
          <div className="rounded-lg border border-white/8 bg-white/4 p-12 backdrop-blur-xl">
            <h2 className="font-display text-sm tracking-widest text-accent-gold">游戏规则</h2>

            <ul className="mt-10 list-none space-y-0 p-0">
              {RULES.map((rule, index) => (
                <motion.li
                  key={rule.no}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.65,
                      ease: RULE_EASE,
                      delay: index * 0.15,
                    },
                  }}
                  className={
                    index > 0
                      ? 'border-t border-white/8 pt-8'
                      : 'pt-0'
                  }
                >
                  <div className="flex gap-5">
                    <span className="shrink-0 font-body text-xs text-accent-gold">{rule.no}</span>
                    <p className="font-body text-base leading-relaxed text-text-primary">
                      {rule.text}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="mt-10 flex justify-start">
            <Link to="/select" className={ctaButtonClass}>
              我已了解，开始挑战 →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
