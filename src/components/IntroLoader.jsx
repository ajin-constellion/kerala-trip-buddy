import { useEffect, useRef, useState } from 'react'

const BRAND_TEXT = 'KERALA TRIP BUDDY'
const TOTAL_DURATION_MS = 3400 // short, punchy, hands-free cinema intro (3.4s)

// Plays on every full page load/reload of "/"; skips only in-app SPA navigation back to "/".
let introPlayedThisLoad = false

const U = (id, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=78&fm=webp`

// 6 iconic Kerala places — pure landscape/place photos (no portraits).
const SCENES = [
  { place: 'Munnar', idx: 0, src: U('photo-1673118857603-6ded0315bc4f'), mode: 'base', fromScale: 1.0, toScale: 1.12, origin: 'center center' },
  { place: 'Alleppey', idx: 1, src: U('photo-1593693411515-c20261bcad6e'), mode: 'wipeRight', fromScale: 1.04, toScale: 1.14, origin: 'center center' },
  { place: 'Athirappilly', idx: 2, src: U('photo-1771837099655-7cfa1649af3d'), mode: 'wipeUp', fromScale: 1.05, toScale: 1.14, origin: 'center center' },
  { place: 'Wayanad', idx: 3, src: U('photo-1691342538271-5a97b7c1c089'), mode: 'diagonal', fromScale: 1.04, toScale: 1.14, origin: 'center center' },
  { place: 'Varkala', idx: 4, src: U('photo-1697193375091-f9bfe3d7ed7b'), mode: 'iris', fromScale: 1.06, toScale: 1.15, origin: 'center center' },
  { place: 'Kovalam', idx: 5, src: U('photo-1576748135861-f254c1582530'), mode: 'whipLeft', fromScale: 1.05, toScale: 1.14, origin: 'center center' },
]

const PLACES = ['Munnar', 'Alleppey', 'Athirappilly', 'Wayanad', 'Varkala', 'Kovalam']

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

function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (introPlayedThisLoad) return false
  if (window.location.pathname !== '/') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

// Corner destination vectors for each character of "KERALA TRIP BUDDY"
// KERALA (0..5) -> top-left | TRIP (7..10) -> top-right
// BU (12..13) -> bottom-left | DDY (14..16) -> bottom-right
function getCornerVector(i) {
  if (i <= 5) return { tx: -64, ty: -48, rz: -20 }
  if (i >= 7 && i <= 10) return { tx: 64, ty: -48, rz: 20 }
  if (i >= 12 && i <= 13) return { tx: -60, ty: 50, rz: 18 }
  if (i >= 14) return { tx: 60, ty: 50, rz: -18 }
  return { tx: 0, ty: 0, rz: 0 }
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
  const titleLineRef = useRef(null)
  const charRefs = useRef([])
  const hudRef = useRef(null)
  const frameRef = useRef(null)
  const placeNameRef = useRef(null)
  const chapterNumRef = useRef(null)
  const chaptersRef = useRef(null)
  const tickRefs = useRef([])
  const progressFillRef = useRef(null)
  const flashRef = useRef(null)
  const sheenRef = useRef(null)

  const activeSceneRef = useRef(-1)
  const completedRef = useRef(false)
  const startTimeRef = useRef(0)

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
      introPlayedThisLoad = true
      document.body.style.overflow = prevOverflow
      window.scrollTo(0, 0)
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true })
        window.__lenis.start()
      }
      setMounted(false)
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') finish()
    }

    window.addEventListener('keydown', onKeyDown)

    const count = SCENES.length
    const letters = BRAND_TEXT.split('')
    startTimeRef.current = performance.now()
    let rafId

    const render = (now) => {
      const elapsed = now - startTimeRef.current
      const p = clamp(elapsed / TOTAL_DURATION_MS)
      const isMobile = window.innerWidth <= 768
      const seqP = clamp(p / 0.8)
      const span = 1 / (count - 1)

      // Compute current active scene for editorial cinema HUD
      const activeSceneIdx = Math.min(count - 1, Math.floor(seqP * count))
      if (activeSceneIdx !== activeSceneRef.current) {
        activeSceneRef.current = activeSceneIdx
        const meta = SCENES[activeSceneIdx]
        if (placeNameRef.current) placeNameRef.current.textContent = meta.place.toUpperCase()
        if (chapterNumRef.current) {
          chapterNumRef.current.textContent = `0${meta.idx + 1} / 0${PLACES.length}`
        }
      }

      // Update 6 slim chapter progress ticks directly (zero re-renders)
      for (let c = 0; c < PLACES.length; c++) {
        const tick = tickRefs.current[c]
        if (!tick) continue
        const cStart = c / PLACES.length
        const cEnd = (c + 1) / PLACES.length
        const fill = clamp((seqP - cStart) / (cEnd - cStart))
        tick.style.transform = `scaleX(${fill.toFixed(3)})`
      }

      // 1) Scroll-driven 2-shot place journey (wide establishing -> optical zoom-in detail)
      for (let i = 0; i < count; i++) {
        const el = kfRefs.current[i]
        if (!el) continue
        const scene = SCENES[i]

        if (i === 0) {
          const s = lerp(scene.fromScale, scene.toScale, range(seqP, 0, span * 1.4))
          const dim = lerp(1, 0.72, range(seqP, span * 0.6, span * 1.5))
          el.style.opacity = `${dim.toFixed(3)}`
          el.style.visibility = 'visible'
          el.style.transform = `translate3d(0, 0, 0) scale(${s.toFixed(4)})`
          continue
        }

        const start = (i - 1) * span
        const end = i * span
        const t = easeOutCubic(range(seqP, start, end))
        const settle = easeOutCubic(range(seqP, start, Math.min(1, end + span * 0.7)))

        // Hide scenes far behind the current active stack to save GPU fill-rate
        if (t <= 0.001 || i < activeSceneIdx - 1) {
          el.style.opacity = '0'
          el.style.visibility = 'hidden'
          continue
        }
        el.style.visibility = 'visible'

        const scale = lerp(scene.fromScale, scene.toScale, settle)

        // Subtle dim on the outgoing layer when the next layer arrives for optical depth
        const nextStart = i * span
        const outDim = i < count - 1 ? lerp(1, 0.78, range(seqP, nextStart, nextStart + span * 0.8)) : 1

        if (scene.mode === 'detailZoom') {
          el.style.clipPath = 'none'
          el.style.opacity = `${(t * outDim).toFixed(3)}`
          el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
          continue
        }

        if (isMobile) {
          el.style.clipPath = 'none'
          el.style.opacity = `${(t * outDim).toFixed(3)}`
          el.style.transform = `translate3d(0, 0, 0) scale(${lerp(1.08, 1.0, settle).toFixed(4)})`
          continue
        }

        if (scene.mode === 'wipeRight') {
          el.style.opacity = `${outDim.toFixed(3)}`
          el.style.clipPath = `inset(0% ${lerp(100, 0, t).toFixed(2)}% 0% 0%)`
          el.style.transform = `translate3d(${lerp(-4, 0, settle).toFixed(2)}%, 0, 0) scale(${scale.toFixed(4)})`
        } else if (scene.mode === 'wipeUp') {
          el.style.opacity = `${outDim.toFixed(3)}`
          el.style.clipPath = `inset(${lerp(100, 0, t).toFixed(2)}% 0% 0% 0%)`
          el.style.transform = `translate3d(0, ${lerp(4, 0, settle).toFixed(2)}%, 0) scale(${scale.toFixed(4)})`
        } else if (scene.mode === 'diagonal') {
          const lead = lerp(-20, 130, t)
          const trail = Math.max(0, lead - 22)
          el.style.opacity = `${outDim.toFixed(3)}`
          el.style.clipPath = `polygon(0% 0%, ${Math.min(100, lead).toFixed(2)}% 0%, ${Math.min(100, trail).toFixed(2)}% 100%, 0% 100%)`
          el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
        } else if (scene.mode === 'iris') {
          el.style.opacity = `${outDim.toFixed(3)}`
          el.style.clipPath = `circle(${lerp(0, 135, t).toFixed(2)}% at 50% 50%)`
          el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
        } else if (scene.mode === 'whipLeft') {
          el.style.opacity = `${outDim.toFixed(3)}`
          el.style.clipPath = `inset(0% 0% 0% ${lerp(100, 0, t).toFixed(2)}%)`
          el.style.transform = `translate3d(${lerp(5, 0, settle).toFixed(2)}%, 0, 0) rotateZ(${lerp(-1.2, 0, settle).toFixed(2)}deg) scale(${scale.toFixed(4)})`
        }
      }

      // 2) Cinema hairline HUD, chapter ticks & corner crop marks fade gently into shatter
      const hudOut = range(p, 0.72, 0.84)
      const hudOpacity = `${(1 - hudOut).toFixed(3)}`
      if (hudRef.current) hudRef.current.style.opacity = hudOpacity
      if (chaptersRef.current) chaptersRef.current.style.opacity = hudOpacity
      if (frameRef.current) {
        const frameScale = lerp(1.0, 1.045, range(p, 0.7, 0.86))
        frameRef.current.style.transform = `translate3d(0, 0, 0) scale(${frameScale.toFixed(4)})`
        frameRef.current.style.opacity = `${(1 - hudOut).toFixed(3)}`
      }

      // 3) Shatter final Kovalam shot into 11 jagged torn shards (0.8 -> 1.0)
      const tearing = p >= 0.8
      if (tearing) {
        if (stageRef.current) stageRef.current.style.opacity = '0'
        if (shardsWrapRef.current) shardsWrapRef.current.style.opacity = '1'

        const rawExit = range(p, 0.8, 1.0)
        for (let i = 0; i < SHARDS.length; i++) {
          const el = shardRefs.current[i]
          if (!el) continue
          const s = SHARDS[i]
          const localT = easeOutCubic(clamp((rawExit - s.delay) / (1 - s.delay)))
          if (isMobile) {
            el.style.transform = `translate3d(${(s.tx * 0.8 * localT).toFixed(2)}vw, ${(s.ty * 0.8 * localT).toFixed(2)}vh, 0) rotateZ(${(s.rz * 0.55 * localT).toFixed(1)}deg) scale(${lerp(1.03, s.s, localT).toFixed(3)})`
          } else {
            el.style.transform = `translate3d(${(s.tx * localT).toFixed(2)}vw, ${(s.ty * localT).toFixed(2)}vh, 0) rotateZ(${(s.rz * localT).toFixed(1)}deg) rotateX(${(s.rx * localT).toFixed(1)}deg) rotateY(${(s.ry * localT).toFixed(1)}deg) scale(${lerp(1.06, s.s, localT).toFixed(3)})`
          }
          el.style.opacity = `${lerp(1, 0, range(localT, 0.45, 1.0)).toFixed(3)}`
        }
      } else {
        if (stageRef.current) stageRef.current.style.opacity = '1'
        if (shardsWrapRef.current) shardsWrapRef.current.style.opacity = '0'
      }

      // 4) Luminous diagonal sheen sweep right before crack + warm radial flash at burst
      if (sheenRef.current) {
        const sheenT = range(p, 0.68, 0.86)
        sheenRef.current.style.transform = `translate3d(${lerp(-130, 130, sheenT).toFixed(1)}%, 0, 0)`
        sheenRef.current.style.opacity = `${(Math.sin(sheenT * Math.PI) * 0.45).toFixed(3)}`
      }
      if (flashRef.current) {
        const flashT = range(p, 0.78, 0.88)
        flashRef.current.style.opacity = `${(Math.sin(flashT * Math.PI) * 0.34).toFixed(3)}`
      }

      // 5) Letters ripple subtly with scroll velocity (desktop), then SPLIT to all 4 corners!
      const rawOut = range(p, 0.72, 1.0)
      const cornerEase = rawOut * rawOut * rawOut
      const total = letters.length
      const vhPx = window.innerHeight / 100
      const vwPx = window.innerWidth / 100
      for (let i = 0; i < total; i++) {
        const el = charRefs.current[i]
        if (!el) continue
        const wave = isMobile ? 0 : Math.sin(clamp(p / 0.72) * Math.PI * 2 + i * 0.25) * 3.5 * (1 - rawOut)
        const v = getCornerVector(i)
        const tx = (v.tx * vwPx * cornerEase).toFixed(1)
        const ty = (v.ty * vhPx * cornerEase + wave).toFixed(1)
        const rz = (v.rz * cornerEase).toFixed(1)
        const s = lerp(1.0, isMobile ? 2.1 : 2.8, cornerEase).toFixed(3)
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateZ(${rz}deg) scale(${s})`
        el.style.opacity = `${lerp(1, 0, range(rawOut, 0.45, 0.96)).toFixed(3)}`
      }

      // Subtle steady cinematic tilt on desktop
      if (titleLineRef.current && !isMobile) {
        const skew = (Math.sin(p * Math.PI * 2) * -2.2 * (1 - rawOut)).toFixed(2)
        titleLineRef.current.style.transform = `scale(1, 1.32) skewX(${skew}deg)`
      }

      // 6) Container starts hidden -> reveals fast during intro
      if (copyRef.current) {
        const revealIn = easeOutCubic(range(p, 0.06, 0.2))
        const breathe = lerp(0.88, 1.04, revealIn)
        const yOffset = lerp(28, 0, revealIn)
        copyRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`
        copyRef.current.style.opacity = `${revealIn.toFixed(3)}`
      }

      // 7) Bottom master progress bar locked 1:1 to timeline
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (p >= 1) {
        finish()
        return
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      if (window.__lenis) window.__lenis.start()
    }
  }, [mounted])

  if (!mounted) return null

  const finalScene = SCENES[SCENES.length - 1].src

  return (
    <div
      className="intro-loader"
      role="dialog"
      aria-modal="true"
      aria-label="Kerala Trip Buddy scroll intro"
    >
      <div className="intro-loader__stage" ref={stageRef}>
        {SCENES.map((scene, i) => (
          <img
            key={scene.src}
            ref={(el) => { kfRefs.current[i] = el }}
            src={scene.src}
            alt=""
            className="intro-loader__video"
            style={{
              opacity: i === 0 ? 1 : 0,
              zIndex: i + 1,
              transformOrigin: scene.origin,
            }}
            decoding="async"
            loading="eager"
            fetchPriority={i === 0 ? 'high' : 'low'}
            draggable="false"
          />
        ))}
        <div className="intro-loader__scrim" style={{ zIndex: 20 }} aria-hidden="true" />
        <div className="intro-loader__glow" style={{ zIndex: 21 }} aria-hidden="true" />
        <div className="intro-loader__grain" style={{ zIndex: 22 }} aria-hidden="true" />
        <div className="intro-loader__sheen" ref={sheenRef} style={{ zIndex: 23, opacity: 0 }} aria-hidden="true" />
      </div>

      {/* Editorial 35mm cinema crop frame */}
      <div className="intro-loader__frame" ref={frameRef} aria-hidden="true">
        <span className="intro-loader__corner intro-loader__corner--tl" />
        <span className="intro-loader__corner intro-loader__corner--tr" />
        <span className="intro-loader__corner intro-loader__corner--bl" />
        <span className="intro-loader__corner intro-loader__corner--br" />
      </div>

      {/* Minimal cinema destination HUD */}
      <div className="intro-loader__hud" ref={hudRef} aria-hidden="true">
        <div className="intro-loader__hud-left">
          <span className="intro-loader__dot" />
          <span className="intro-loader__place" ref={placeNameRef}>MUNNAR</span>
        </div>
        <div className="intro-loader__chapter" ref={chapterNumRef}>01 / 06</div>
      </div>

      {/* 6 slim chapter progress ticks along the bottom */}
      <div className="intro-loader__chapters" ref={chaptersRef} aria-hidden="true">
        {PLACES.map((place, c) => (
          <div key={place} className="intro-loader__tick-track">
            <span
              ref={(el) => { tickRefs.current[c] = el }}
              className="intro-loader__tick-fill"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        ))}
      </div>

      {/* 11 jagged random torn shards using the final Kovalam shot */}
      <div className="intro-loader__shards" ref={shardsWrapRef} aria-hidden="true" style={{ opacity: 0 }}>
        {SHARDS.map((shard, i) => (
          <div
            key={i}
            ref={(el) => { shardRefs.current[i] = el }}
            className="intro-loader__shard"
            style={{
              clipPath: shard.clip,
              backgroundImage: `url("${finalScene}")`,
            }}
          />
        ))}
      </div>

      <div className="intro-loader__flash" ref={flashRef} aria-hidden="true" style={{ opacity: 0 }} />

      {/* Giant single-line uppercase brand text (hidden initially, reveals on scroll, splits to 4 corners) */}
      <div
        className="intro-loader__copy intro-loader__copy--float"
        ref={copyRef}
        style={{ zIndex: 30, opacity: 0, transform: 'translate3d(0, 28px, 0) scale(0.88)' }}
        aria-hidden="true"
      >
        <div className="intro-loader__title-mask">
          <div className="intro-loader__title-line intro-loader__title-line--single" ref={titleLineRef}>
            {BRAND_TEXT.split('').map((char, i) => (
              <span
                key={i}
                ref={(el) => { charRefs.current[i] = el }}
                className="intro-loader__char"
                style={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="intro-loader__progress" aria-hidden="true">
        <div
          className="intro-loader__progress-fill"
          ref={progressFillRef}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  )
}
