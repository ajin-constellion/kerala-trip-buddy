import { useEffect, useRef, useState } from 'react'

const BRAND_TEXT = 'KERALA TRIP BUDDY'
const SCROLL_RANGE = 2800 // smooth virtual px across all 8 keyframes + shatter exit
const DAMPING = 10.5 // frame-rate-independent exponential smoothing

const KEYFRAMES = [
  { src: '/videos/keyframes/kf_01.webp', mode: 'base' },
  { src: '/videos/keyframes/kf_02.webp', mode: 'fade' },
  { src: '/videos/keyframes/kf_03.webp', mode: 'wipeRight' },
  { src: '/videos/keyframes/kf_04.webp', mode: 'wipeUp' },
  { src: '/videos/keyframes/kf_05.webp', mode: 'fade' },
  { src: '/videos/keyframes/kf_06.webp', mode: 'wipeLeft' },
  { src: '/videos/keyframes/kf_07.webp', mode: 'iris' },
  { src: '/videos/keyframes/kf_08.webp', mode: 'fade' },
]

// 11 jagged, randomly angled tear-shards covering 100% of the viewport seamlessly.
const SHARDS = [
  { clip: 'polygon(0% 0%, 29% 0%, 25% 24%, 14% 38%, 0% 34%)', tx: -78, ty: -64, rz: -38, rx: 32, ry: -28, s: 0.88, delay: 0.0 },
  { clip: 'polygon(27% 0%, 58% 0%, 62% 22%, 44% 35%, 23% 26%)', tx: -16, ty: -86, rz: 22, rx: -38, ry: 18, s: 0.92, delay: 0.06 },
  { clip: 'polygon(56% 0%, 82% 0%, 76% 29%, 59% 25%)', tx: 46, ty: -78, rz: 42, rx: 28, ry: 34, s: 0.84, delay: 0.02 },
  { clip: 'polygon(80% 0%, 100% 0%, 100% 38%, 84% 44%, 74% 27%)', tx: 88, ty: -52, rz: -34, rx: -26, ry: -32, s: 0.9, delay: 0.09 },
  { clip: 'polygon(0% 32%, 16% 36%, 29% 56%, 19% 74%, 0% 68%)', tx: -94, ty: 12, rz: -28, rx: 18, ry: 44, s: 0.86, delay: 0.04 },
  { clip: 'polygon(14% 36%, 26% 23%, 46% 33%, 51% 62%, 27% 58%)', tx: -28, ty: 18, rz: 36, rx: -42, ry: -22, s: 1.08, delay: 0.0 },
  { clip: 'polygon(43% 33%, 61% 21%, 76% 27%, 69% 58%, 49% 62%)', tx: 32, ty: -14, rz: -46, rx: 36, ry: 26, s: 1.06, delay: 0.03 },
  { clip: 'polygon(74% 25%, 86% 42%, 100% 36%, 100% 72%, 81% 69%, 67% 56%)', tx: 96, ty: 24, rz: 32, rx: -22, ry: -40, s: 0.86, delay: 0.07 },
  { clip: 'polygon(0% 66%, 21% 72%, 34% 100%, 0% 100%)', tx: -74, ty: 88, rz: 34, rx: -36, ry: 28, s: 0.88, delay: 0.08 },
  { clip: 'polygon(19% 72%, 29% 55%, 51% 60%, 66% 100%, 31% 100%)', tx: -8, ty: 94, rz: -26, rx: 40, ry: -18, s: 0.92, delay: 0.02 },
  { clip: 'polygon(49% 60%, 71% 56%, 83% 67%, 100% 70%, 100% 100%, 64% 100%)', tx: 66, ty: 84, rz: 44, rx: -34, ry: -28, s: 0.84, delay: 0.05 },
]

const INTRO_STORAGE_KEY = 'ktb-intro-played'

function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (window.location.pathname !== '/') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false

  const navEntry = performance.getEntriesByType?.('navigation')?.[0]
  const isReload = navEntry?.type === 'reload'

  try {
    if (isReload) {
      sessionStorage.removeItem(INTRO_STORAGE_KEY)
      return true
    }
    return sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1'
  } catch {
    return true
  }
}

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const lerp = (a, b, t) => a + (b - a) * t
const range = (v, start, end) => clamp((v - start) / (end - start))
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

export default function IntroLoader() {
  const [mounted, setMounted] = useState(shouldShowIntro)

  const stageRef = useRef(null)
  const kfRefs = useRef([])
  const shardsWrapRef = useRef(null)
  const shardRefs = useRef([])
  const copyRef = useRef(null)
  const charRefs = useRef([])
  const progressFillRef = useRef(null)
  const flashRef = useRef(null)
  const hintRef = useRef(null)

  const targetRef = useRef(0)
  const currentRef = useRef(0)
  const completedRef = useRef(false)
  const lastTouchYRef = useRef(0)

  useEffect(() => {
    if (!mounted) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    if (window.__lenis) {
      window.__lenis.stop()
      window.__lenis.scrollTo(0, { immediate: true })
    }

    const finish = () => {
      if (completedRef.current) return
      completedRef.current = true
      try {
        sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
      } catch {
        // ignore storage errors
      }
      document.body.style.overflow = prevOverflow
      window.scrollTo(0, 0)
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true })
      }
      setMounted(false)
      setTimeout(() => {
        window.scrollTo(0, 0)
        if (window.__lenis) {
          window.__lenis.scrollTo(0, { immediate: true })
          window.__lenis.start()
        }
      }, 120)
    }

    const addDelta = (deltaY) => {
      if (completedRef.current) return
      const clamped = Math.max(-220, Math.min(220, deltaY))
      targetRef.current = clamp(targetRef.current + clamped / SCROLL_RANGE)
    }

    const onWheel = (e) => {
      e.preventDefault()
      e.stopPropagation()
      addDelta(e.deltaY)
    }

    const onTouchStart = (e) => {
      if (e.touches.length) lastTouchYRef.current = e.touches[0].clientY
    }

    const onTouchMove = (e) => {
      if (!e.touches.length) return
      e.preventDefault()
      e.stopPropagation()
      const y = e.touches[0].clientY
      const deltaY = (lastTouchYRef.current - y) * 2.0
      lastTouchYRef.current = y
      addDelta(deltaY)
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        targetRef.current = 1
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        e.stopPropagation()
        addDelta(180)
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        e.stopPropagation()
        addDelta(-180)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true })
    window.addEventListener('keydown', onKeyDown, { capture: true })

    const kfCount = KEYFRAMES.length
    const letters = BRAND_TEXT.split('')
    let lastTime = performance.now()
    let rafId

    const render = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const alpha = 1 - Math.exp(-DAMPING * dt)
      const next = lerp(currentRef.current, targetRef.current, alpha)
      currentRef.current = Math.abs(targetRef.current - next) < 0.00025 ? targetRef.current : next
      const p = currentRef.current

      // 1) Pure GPU transitions across all 8 keyframes (0.0 -> 0.84)
      const seqP = clamp(p / 0.84)
      const span = 1 / (kfCount - 1)

      for (let i = 0; i < kfCount; i++) {
        const el = kfRefs.current[i]
        if (!el) continue
        const mode = KEYFRAMES[i].mode

        if (i === 0) {
          const s = lerp(1.0, 1.1, range(seqP, 0, span * 1.4))
          el.style.opacity = '1'
          el.style.transform = `translate3d(0, 0, 0) scale(${s})`
          continue
        }

        const start = (i - 1) * span
        const end = i * span
        const t = easeOutCubic(range(seqP, start, end))
        const settle = range(seqP, start, Math.min(1, end + span * 0.6))
        const scale = lerp(1.12, 1.0, settle)

        if (t <= 0.001) {
          el.style.opacity = '0'
          continue
        }

        el.style.transform = `translate3d(0, 0, 0) scale(${scale})`

        if (mode === 'fade') {
          el.style.opacity = `${t}`
          el.style.clipPath = 'none'
        } else if (mode === 'wipeRight') {
          el.style.opacity = '1'
          el.style.clipPath = `inset(0% ${lerp(100, 0, t)}% 0% 0%)`
        } else if (mode === 'wipeLeft') {
          el.style.opacity = '1'
          el.style.clipPath = `inset(0% 0% 0% ${lerp(100, 0, t)}%)`
        } else if (mode === 'wipeUp') {
          el.style.opacity = '1'
          el.style.clipPath = `inset(${lerp(100, 0, t)}% 0% 0% 0%)`
        } else if (mode === 'iris') {
          el.style.opacity = '1'
          el.style.clipPath = `circle(${lerp(0, 130, t)}% at 50% 50%)`
        }
      }

      // 2) Tear final keyframe into 11 jagged 3D shards (0.84 -> 1.0)
      const tearing = p >= 0.84
      if (tearing) {
        if (stageRef.current) stageRef.current.style.opacity = '0'
        if (shardsWrapRef.current) shardsWrapRef.current.style.opacity = '1'

        const rawExit = range(p, 0.84, 1.0)
        for (let i = 0; i < SHARDS.length; i++) {
          const el = shardRefs.current[i]
          if (!el) continue
          const s = SHARDS[i]
          const localT = easeOutCubic(clamp((rawExit - s.delay) / (1 - s.delay)))
          el.style.transform = `translate3d(${s.tx * localT}vw, ${s.ty * localT}vh, 0) rotateZ(${s.rz * localT}deg) rotateX(${s.rx * localT}deg) rotateY(${s.ry * localT}deg) scale(${lerp(1.06, s.s, localT)})`
          el.style.opacity = `${lerp(1, 0, range(localT, 0.45, 1.0))}`
        }
      } else {
        if (stageRef.current) stageRef.current.style.opacity = '1'
        if (shardsWrapRef.current) shardsWrapRef.current.style.opacity = '0'
      }

      // 3) Subtle flash right at the crack moment
      if (flashRef.current) {
        const flashT = range(p, 0.82, 0.9)
        flashRef.current.style.opacity = `${Math.sin(flashT * Math.PI) * 0.25}`
      }

      // 4) Per-letter 3D entrance synced to scroll (0.02 -> 0.50)
      const total = letters.length
      for (let i = 0; i < total; i++) {
        const el = charRefs.current[i]
        if (!el) continue
        const start = 0.02 + (i / total) * 0.34
        const end = start + 0.16
        const t = easeOutCubic(range(p, start, end))
        el.style.transform = `translate3d(0, ${lerp(118, 0, t)}%, 0) rotateX(${lerp(-60, 0, t)}deg)`
        el.style.opacity = `${t}`
      }

      // 5) Title bursts forward on exit (0.81 -> 0.96)
      if (copyRef.current) {
        const copyOut = easeOutCubic(range(p, 0.81, 0.96))
        copyRef.current.style.transform = `translate3d(0, ${lerp(0, -34, copyOut)}px, 0) rotateX(${lerp(0, -14, copyOut)}deg) scale(${lerp(1, 1.38, copyOut)})`
        copyRef.current.style.opacity = `${lerp(1, 0, copyOut)}`
      }

      // 6) Progress bar
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${p})`
      }

      // 7) Scroll cue fades as soon as scrolling begins
      if (hintRef.current) {
        hintRef.current.style.opacity = `${1 - range(p, 0.02, 0.12)}`
      }

      if (p >= 0.997 && targetRef.current >= 0.997) {
        finish()
        return
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('touchstart', onTouchStart, { capture: true })
      window.removeEventListener('touchmove', onTouchMove, { capture: true })
      window.removeEventListener('keydown', onKeyDown, { capture: true })
      document.body.style.overflow = prevOverflow
      if (window.__lenis) window.__lenis.start()
    }
  }, [mounted])

  if (!mounted) return null

  const finalKeyframe = KEYFRAMES[KEYFRAMES.length - 1].src

  return (
    <div
      className="intro-loader"
      role="dialog"
      aria-modal="true"
      aria-label="Kerala Trip Buddy scroll intro"
    >
      {/* Ultra-fast GPU keyframe layer stack (540 KB total!) */}
      <div className="intro-loader__stage" ref={stageRef}>
        {KEYFRAMES.map((kf, i) => (
          <img
            key={kf.src}
            ref={(el) => { kfRefs.current[i] = el }}
            src={kf.src}
            alt=""
            className="intro-loader__video"
            style={{ opacity: i === 0 ? 1 : 0, zIndex: i + 1 }}
            decoding="async"
            loading="eager"
            fetchPriority={i === 0 ? 'high' : 'low'}
            draggable="false"
          />
        ))}
        <div className="intro-loader__scrim" style={{ zIndex: 20 }} aria-hidden="true" />
        <div className="intro-loader__glow" style={{ zIndex: 21 }} aria-hidden="true" />
        <div className="intro-loader__progress" style={{ zIndex: 22 }} aria-hidden="true">
          <div
            className="intro-loader__progress-fill"
            ref={progressFillRef}
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* 11 jagged random torn shards using the final keyframe directly */}
      <div className="intro-loader__shards" ref={shardsWrapRef} aria-hidden="true" style={{ opacity: 0 }}>
        {SHARDS.map((shard, i) => (
          <div
            key={i}
            ref={(el) => { shardRefs.current[i] = el }}
            className="intro-loader__shard"
            style={{
              clipPath: shard.clip,
              backgroundImage: `url("${finalKeyframe}")`,
            }}
          />
        ))}
      </div>

      <div className="intro-loader__flash" ref={flashRef} aria-hidden="true" style={{ opacity: 0 }} />

      {/* Giant single-line uppercase brand text driven frame-by-frame by scroll */}
      <div className="intro-loader__copy intro-loader__copy--float" ref={copyRef} aria-hidden="true">
        <div className="intro-loader__title-mask">
          <div className="intro-loader__title-line intro-loader__title-line--single">
            {BRAND_TEXT.split('').map((char, i) => (
              <span
                key={i}
                ref={(el) => { charRefs.current[i] = el }}
                className="intro-loader__char"
                style={{ opacity: 0, transform: 'translate3d(0, 118%, 0) rotateX(-60deg)' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Animated mouse-wheel + chevron scroll indicator icon */}
      <div className="intro-loader__scroll-cue" ref={hintRef} aria-hidden="true">
        <svg className="intro-loader__mouse" viewBox="0 0 28 42" fill="none">
          <rect x="2" y="2" width="24" height="38" rx="12" stroke="currentColor" strokeWidth="2" />
          <line className="intro-loader__mouse-wheel" x1="14" y1="10" x2="14" y2="17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <svg className="intro-loader__chevron" viewBox="0 0 20 12" fill="none">
          <path d="M2 2l8 8 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}
