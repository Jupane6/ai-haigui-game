import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageVideoBackground } from '../components/PageVideoBackground'

const ENTRY_EASE = [0.16, 1, 0.3, 1] as const

const PARALLAX_MAX = 10

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 18 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.85, ease: ENTRY_EASE, delay },
    },
  }
}

/** 封面页（路由：/）— 极简 · 东方悬疑 · 电影感 */
export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const toggleMute = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    el.muted = !el.muted
    setMuted(el.muted)
  }, [])

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      const nx = (e.clientX / w - 0.5) * 2
      const ny = (e.clientY / h - 0.5) * 2
      setParallax({
        x: Math.max(-PARALLAX_MAX, Math.min(PARALLAX_MAX, nx * PARALLAX_MAX)),
        y: Math.max(-PARALLAX_MAX, Math.min(PARALLAX_MAX, ny * PARALLAX_MAX)),
      })
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <PageVideoBackground variant="home" videoRef={videoRef} />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* 品牌 */}
        <p className="absolute left-8 top-10 z-20 font-display text-[10px] tracking-[0.45em] text-white/35 md:left-12 md:top-12">
          海龟汤
        </p>

        {/* 主内容区：正中偏上，大留白 */}
        <div className="flex flex-1 flex-col justify-center px-8 pb-36 pt-24 md:px-16 md:pb-44">
          <div className="mx-auto w-full max-w-4xl text-center">
            {/* 仅主标题区视差 */}
            <div
              style={{
                transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
                transition: 'transform 0.14s ease-out',
              }}
            >
              <motion.h1
                className="font-display text-[8vw] font-semibold leading-[1.05] tracking-[0.22em] text-white md:text-[min(8vw,5.5rem)]"
                {...fadeUp(0)}
              >
                海龟汤
              </motion.h1>

              <motion.p
                className="mt-8 font-body text-[10px] font-light uppercase tracking-[0.42em] text-white/45 md:text-[11px] md:tracking-[0.48em]"
                {...fadeUp(0.12)}
              >
                LATERAL THINKING PUZZLE
              </motion.p>
            </div>

            <motion.p
              className="mx-auto mt-12 max-w-md font-body text-sm font-light leading-relaxed text-white/60 md:text-base"
              {...fadeUp(0.24)}
            >
              每一个谜题，都藏着你想不到的真相
            </motion.p>

            <motion.div className="mt-14 md:mt-16" {...fadeUp(0.36)}>
              <Link
                to="/rules"
                className="inline-flex items-center gap-2 border border-white bg-transparent px-10 py-3.5 font-body text-sm font-normal tracking-[0.12em] text-white transition-[background-color,color,border-color] duration-300 ease-out hover:border-white hover:bg-white hover:text-black"
              >
                开始挑战 →
              </Link>
            </motion.div>

            <motion.p
              className="mt-10 font-body text-[10px] tracking-widest text-white/30"
              {...fadeUp(0.48)}
            >
              已有 12,847 人挑战
            </motion.p>
          </div>
        </div>

        {/* 底部滚动提示：细线箭头 */}
        <div className="pointer-events-none absolute bottom-10 left-1/2 z-20 -translate-x-1/2">
          <motion.div
            aria-hidden
            animate={{ y: [0, 5, 0] }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="text-white/25"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? '开启声音' : '静音'}
          className="absolute bottom-10 right-8 z-20 border-0 bg-transparent px-1 py-1 font-body text-[9px] uppercase tracking-[0.2em] text-white/30 transition-colors duration-300 hover:text-white/55 md:right-12"
        >
          {muted ? '静音' : '有声'}
        </button>
      </div>
    </div>
  )
}
