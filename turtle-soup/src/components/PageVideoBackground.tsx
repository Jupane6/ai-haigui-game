import type { Ref } from 'react'
import { BG_VIDEO_URL } from '../constants'

/** 首页：电影感上下压暗，中间略透 */
const CINEMA_MASK =
  'linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.38) 48%, rgba(0,0,0,0.38) 52%, rgba(0,0,0,0.96) 100%)'

type TPageVideoBackgroundProps = {
  variant: 'home' | 'inner'
  videoRef?: Ref<HTMLVideoElement>
}

export function PageVideoBackground({ variant, videoRef }: TPageVideoBackgroundProps) {
  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="pointer-events-none fixed inset-0 h-screen w-screen object-cover"
        style={{ zIndex: 0 }}
        src={BG_VIDEO_URL}
      />
      {variant === 'home' ? (
        <div
          className="pointer-events-none fixed inset-0 z-0"
          style={{ background: CINEMA_MASK }}
          aria-hidden
        />
      ) : (
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-black/58 backdrop-blur-2xl backdrop-saturate-75"
          aria-hidden
        />
      )}
    </>
  )
}
