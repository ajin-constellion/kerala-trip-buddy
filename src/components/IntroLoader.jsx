import { useEffect, useRef, useState } from 'react'

const BRAND_TEXT = 'KERALA TRIP BUDDY'
const TOTAL_DURATION_MS = 4200 // silky unhurried cinema rhythm across 6 scenes + shatter
const PRELOAD_TIMEOUT_MS = 1100 // max wait for image decode before starting smoothly

// Plays on every full page load/reload of "/"; skips only in-app SPA navigation back to "/".
let introPlayedThisLoad = false

const U = (id, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=78&fm=webp`

// 6 iconic Kerala places — pure landscape/place photos (no portraits).
const SCENES = [
  { place: 'Munnar', idx: 0, src: U('photo-1673118857603-6ded0315bc4f'), mode: 'base', fromScale: 1.0, toScale: 1.12, origin: 'center center' },
  { place: 'Alleppey', idx: 1, src: U('photo-1593693411515-c20261bcad6e'), mode: 'wipeRight', fromScale: 1.05, toScale: 1.13, origin: 'center center' },
  { place: 'Athirappilly', idx: 2, src: U('photo-1771837099655-7cfa1649af3d'), mode: 'wipeUp', fromScale: 1.06, toScale: 1.13, origin: 'center center' },
  { place: 'Wayanad', idx: 3, src: U('photo-1691342538271-5a97b7c1c089'), mode: 'diagonal', fromScale: 1.05, toScale: 1.13, origin: 'center center' },
  { place: 'Varkala', idx: 4, src: U('photo-1697193375091-f9bfe3d7ed7b'), mode: 'iris', fromScale: 1.07, toScale: 1.14, origin: 'center center' },
  { place: 'Kovalam', idx: 5, src: U('photo-1576748135861-f254c1582530'), mode: 'whipLeft', fromScale: 1.06, toScale: 1.13, origin: 'center center' },
]

const PLACES = ['Munnar', 'Alleppey', 'Athirappilly', 'Wayanad', 'Varkala', 'Kovalam']

// 11 jagged, randomly angled tear-shards covering 100% of the viewport seamlessly.
const SHARDS = [
  { clip: 'polygon(0% 0%, 29% 0%, 25% 24%, 14% 38%, 0% 34%)', tx: -76, ty: -62, rz: -34, rx: 28, ry: -24, s: 0.9, delay: 0.0 },
  { clip: 'polygon(27% 0%, 58% 0%, 62% 22%, 44% 35%, 23% 26%)', tx: -14, ty: -82, rz: 20, rx: -32, ry: 16, s: 0.93, delay: 0.05 },
  { clip: 'polygon(56% 0%, 82% 0%, 76% 29%, 59% 25%)', tx: 44, ty: -74, rz: 38, rx: 24, ry: 30, s: 0.86, delay: 0.02 },
  { clip: 'polygon(80% 0%, 100% 0%, 100% 38%, 84% 44%, 74% 27%)', tx: 84, ty: -50, rz: -30, rx: -22, ry: -28, s: 0.91, delay: 0.08 },
  { clip: 'polygon(0% 32%, 16% 36%, 29% 56%, 19% 74%, 0% 68%)', tx: -88, ty: 10, rz: -24, rx: 16, ry: 38, s: 0.88, delay: 0.04 },
  { clip: 'polygon(14% 36%, 26% 23%, 46% 33%, 51% 62%, 27% 58%)', tx: -26, ty: 16, rz: 32, rx: -36, ry: -20, s: 1.06, delay: 0.0 },
  { clip: 'polygon(43% 33%, 61% 21%, 76% 27%, 69% 58%, 49% 62%)', tx: 30, ty: -12, rz: -40, rx: 30, ry: 22, s: 1.05, delay: 0.03 },
  { clip: 'polygon(74% 25%, 86% 42%, 100% 36%, 100% 72%, 81% 69%, 67% 56%)', tx: 90, ty: 22, rz: 28, rx: -20, ry: -34, s: 0.88, delay: 0.06 },
  { clip: 'polygon(0% 66%, 21% 72%, 34% 100%, 0% 100%)', tx: -70, ty: 84, rz: 30, rx: -32, ry: 24, s: 0.9, delay: 0.07 },
  { clip: 'polygon(19% 72%, 29% 55%, 51% 60%, 66% 100%, 31% 100%)', tx: -6, ty: 88, rz: -22, rx: 34, ry: -16, s: 0.93, delay: 0.02 },
  { clip: 'polygon(49% 60%, 71% 56%, 83% 67%, 100% 70%, 100% 100%, 64% 100%)', tx: 62, ty: 80, rz: 38, rx: -30, ry: -24, s: 0.86, delay: 0.05 },
]

function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (introPlayedThisLoad) return false
  if (window.location.pathname !== '/') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

// Corner destination vectors for each character of "KERALA TRIP BUDDY"
function getCornerVector(i) {
  if (i <= 5) return { tx: -62, ty: -46, rz: -18 } // KERALA -> top-left
  if (i >= 7 && i <= 10) return { tx: 62, ty: -46, rz: 18 } // TRIP -> top-right
  if (i >= 12 && i <= 13) return { tx: -58, ty: 48, rz: 16 } // BU -> bottom-left
  if (i >= 14) return { tx: 58, ty: 48, rz: -16 } // DDY -> bottom-right
  return { tx: 0, ty: 0, rz: 0 }
}

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const lerp = (a, b, t) => a + (b - a) * t
const range = (v, start, end) => clamp((v - start) / (end - start))
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2
const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5)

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
  const waveARef = useRef(null)
  const waveBRef = useRef(null)
  const waveCRef = useRef(null)
  const waveDRef = useRef(null)

  const activeSceneRef = useRef(-1)
  const completedRef = useRef(false)

  useEffect(() => {
    if (!mounted) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    if (window.__lenis) {
      window.__lenis.stop()
      window.__lenis.scrollTo(0, { immediate: true })
    }

    let cancelled = false
    let rafId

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

    const startTimeline = () => {
      if (cancelled) return
      let elapsedMs = 0
      let lastNow = performance.now()

      const render = (now) => {
        if (cancelled) return
        // Clamp frame delta so background-tab wakes never cause a jarring jump
        const dtMs = Math.min(48, Math.max(0, now - lastNow))
        lastNow = now
        elapsedMs += dtMs

        const p = clamp(elapsedMs / TOTAL_DURATION_MS)
        const isMobile = window.innerWidth <= 768
        const seqP = clamp(p / 0.78)
        const span = 1 / (count - 1)

        // Update editorial destination HUD smoothly
        const activeSceneIdx = Math.min(count - 1, Math.floor(seqP * count))
        if (activeSceneIdx !== activeSceneRef.current) {
          activeSceneRef.current = activeSceneIdx
          const meta = SCENES[activeSceneIdx]
          if (placeNameRef.current) placeNameRef.current.textContent = meta.place.toUpperCase()
          if (chapterNumRef.current) {
            chapterNumRef.current.textContent = `0${meta.idx + 1} / 0${PLACES.length}`
          }
        }

        // 6 slim bottom chapter ticks locked 1:1 to timeline
        for (let c = 0; c < PLACES.length; c++) {
          const tick = tickRefs.current[c]
          if (!tick) continue
          const fill = clamp((seqP - c / PLACES.length) * PLACES.length)
          tick.style.transform = `scaleX(${fill.toFixed(4)})`
        }

        // 1) Continuous silky Ken Burns + easeInOutCubic transitions across all 6 scenes
        for (let i = 0; i < count; i++) {
          const el = kfRefs.current[i]
          if (!el) continue
          const scene = SCENES[i]

          if (i === 0) {
            const s = lerp(scene.fromScale, scene.toScale, easeInOutSine(range(seqP, 0, span * 1.4)))
            const dim = lerp(1, 0.78, range(seqP, span * 0.5, span * 1.4))
            el.style.opacity = `${dim.toFixed(3)}`
            el.style.visibility = 'visible'
            el.style.transform = `translate3d(0, 0, 0) scale(${s.toFixed(4)})`
            continue
          }

          const start = (i - 1) * span
          const end = i * span
          const rawT = range(seqP, start, end)
          const t = easeInOutCubic(rawT)
          // Scale continues gently past end of wipe so motion NEVER stops abruptly
          const drift = easeInOutSine(range(seqP, start, Math.min(1, end + span * 1.1)))

          if (rawT <= 0.001 || i < activeSceneIdx - 1) {
            el.style.opacity = '0'
            el.style.visibility = 'hidden'
            continue
          }
          el.style.visibility = 'visible'

          const scale = lerp(scene.fromScale, scene.toScale, drift)
          const outDim = i < count - 1 ? lerp(1, 0.82, range(seqP, i * span, (i + 0.9) * span)) : 1

          if (isMobile) {
            el.style.clipPath = 'none'
            el.style.opacity = `${(t * outDim).toFixed(3)}`
            el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
            continue
          }

          if (scene.mode === 'wipeRight') {
            el.style.opacity = `${outDim.toFixed(3)}`
            el.style.clipPath = `inset(0% ${lerp(100, 0, t).toFixed(2)}% 0% 0%)`
            el.style.transform = `translate3d(${lerp(-3.5, 0, drift).toFixed(2)}%, 0, 0) scale(${scale.toFixed(4)})`
          } else if (scene.mode === 'wipeUp') {
            el.style.opacity = `${outDim.toFixed(3)}`
            el.style.clipPath = `inset(${lerp(100, 0, t).toFixed(2)}% 0% 0% 0%)`
            el.style.transform = `translate3d(0, ${lerp(3.5, 0, drift).toFixed(2)}%, 0) scale(${scale.toFixed(4)})`
          } else if (scene.mode === 'diagonal') {
            const lead = lerp(-22, 130, t)
            const trail = Math.max(0, lead - 22)
            el.style.opacity = `${outDim.toFixed(3)}`
            el.style.clipPath = `polygon(0% 0%, ${Math.min(100, lead).toFixed(2)}% 0%, ${Math.min(100, trail).toFixed(2)}% 100%, 0% 100%)`
            el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
          } else if (scene.mode === 'iris') {
            el.style.opacity = `${outDim.toFixed(3)}`
            el.style.clipPath = `circle(${lerp(0, 138, t).toFixed(2)}% at 50% 50%)`
            el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
          } else if (scene.mode === 'whipLeft') {
            el.style.opacity = `${outDim.toFixed(3)}`
            el.style.clipPath = `inset(0% 0% 0% ${lerp(100, 0, t).toFixed(2)}%)`
            el.style.transform = `translate3d(${lerp(4.5, 0, drift).toFixed(2)}%, 0, 0) rotateZ(${lerp(-1.0, 0, drift).toFixed(2)}deg) scale(${scale.toFixed(4)})`
          }
        }

        // 2) Cinema hairline HUD & corner crop marks fade seamlessly into the shatter
        const hudOut = easeInOutSine(range(p, 0.72, 0.84))
        const hudOpacity = `${(1 - hudOut).toFixed(3)}`
        if (hudRef.current) hudRef.current.style.opacity = hudOpacity
        if (chaptersRef.current) chaptersRef.current.style.opacity = hudOpacity
        if (frameRef.current) {
          const frameScale = lerp(1.0, 1.05, easeInOutSine(range(p, 0.7, 0.86)))
          frameRef.current.style.transform = `translate3d(0, 0, 0) scale(${frameScale.toFixed(4)})`
          frameRef.current.style.opacity = `${(1 - hudOut).toFixed(3)}`
        }

        // 3) Smooth 11-shard jagged shatter into the live hero (0.78 -> 1.0)
        const tearing = p >= 0.78
        if (tearing) {
          if (stageRef.current) stageRef.current.style.opacity = '0'
          if (shardsWrapRef.current) shardsWrapRef.current.style.opacity = '1'

          const rawExit = range(p, 0.78, 1.0)
          for (let i = 0; i < SHARDS.length; i++) {
            const el = shardRefs.current[i]
            if (!el) continue
            const s = SHARDS[i]
            const localT = easeInOutCubic(clamp((rawExit - s.delay) / (1 - s.delay)))
            if (isMobile) {
              el.style.transform = `translate3d(${(s.tx * 0.8 * localT).toFixed(2)}vw, ${(s.ty * 0.8 * localT).toFixed(2)}vh, 0) rotateZ(${(s.rz * 0.5 * localT).toFixed(1)}deg) scale(${lerp(1.04, s.s, localT).toFixed(3)})`
            } else {
              el.style.transform = `translate3d(${(s.tx * localT).toFixed(2)}vw, ${(s.ty * localT).toFixed(2)}vh, 0) rotateZ(${(s.rz * localT).toFixed(1)}deg) rotateX(${(s.rx * localT).toFixed(1)}deg) rotateY(${(s.ry * localT).toFixed(1)}deg) scale(${lerp(1.06, s.s, localT).toFixed(3)})`
            }
            el.style.opacity = `${lerp(1, 0, easeInOutSine(range(localT, 0.4, 1.0))).toFixed(3)}`
          }
        } else {
          if (stageRef.current) stageRef.current.style.opacity = '1'
          if (shardsWrapRef.current) shardsWrapRef.current.style.opacity = '0'
        }

        // 4) 4-directional glassy wavy glow ribbons flowing across ALL intro images
        const waveFade = 1 - easeInOutSine(range(p, 0.78, 0.94))
        if (waveARef.current) {
          // Left -> Right warm golden wave
          const xA = lerp(-62, 62, p)
          const yA = Math.sin(p * Math.PI * 3.0) * 14
          const rotA = Math.sin(p * Math.PI * 2.0) * 10 - 14
          waveARef.current.style.transform = `translate3d(${xA.toFixed(2)}%, ${yA.toFixed(2)}%, 0) rotateZ(${rotA.toFixed(2)}deg)`
          waveARef.current.style.opacity = `${(0.68 * waveFade).toFixed(3)}`
        }
        if (waveBRef.current) {
          // Right -> Left cool cyan-coral prism wave
          const xB = lerp(58, -58, p)
          const yB = Math.cos(p * Math.PI * 2.6) * 16
          const rotB = Math.cos(p * Math.PI * 2.2) * 9 + 12
          waveBRef.current.style.transform = `translate3d(${xB.toFixed(2)}%, ${yB.toFixed(2)}%, 0) rotateZ(${rotB.toFixed(2)}deg)`
          waveBRef.current.style.opacity = `${(0.52 * waveFade).toFixed(3)}`
        }
        if (waveCRef.current) {
          // Top -> Bottom pearl-mint wave
          const xC = Math.sin(p * Math.PI * 2.4) * 18
          const yC = lerp(-56, 56, p)
          const rotC = Math.sin(p * Math.PI * 1.8) * 12 + 24
          waveCRef.current.style.transform = `translate3d(${xC.toFixed(2)}%, ${yC.toFixed(2)}%, 0) rotateZ(${rotC.toFixed(2)}deg)`
          waveCRef.current.style.opacity = `${(0.46 * waveFade).toFixed(3)}`
        }
        if (waveDRef.current) {
          // Bottom -> Top diagonal rose-gold wave
          const xD = Math.cos(p * Math.PI * 2.8) * 20
          const yD = lerp(56, -56, p)
          const rotD = Math.cos(p * Math.PI * 2.0) * 11 - 22
          waveDRef.current.style.transform = `translate3d(${xD.toFixed(2)}%, ${yD.toFixed(2)}%, 0) rotateZ(${rotD.toFixed(2)}deg)`
          waveDRef.current.style.opacity = `${(0.44 * waveFade).toFixed(3)}`
        }

        // Luminous diagonal sheen sweep + soft warm radial flash at crack moment
        if (sheenRef.current) {
          const sheenT = range(p, 0.64, 0.84)
          sheenRef.current.style.transform = `translate3d(${lerp(-130, 130, easeInOutSine(sheenT)).toFixed(1)}%, 0, 0)`
          sheenRef.current.style.opacity = `${(Math.sin(sheenT * Math.PI) * 0.42).toFixed(3)}`
        }
        if (flashRef.current) {
          const flashT = range(p, 0.76, 0.88)
          flashRef.current.style.opacity = `${(Math.sin(flashT * Math.PI) * 0.28).toFixed(3)}`
        }

        // 5) Smooth 4-corner word split & fade (0.72 -> 1.0)
        const rawOut = range(p, 0.72, 1.0)
        const cornerEase = easeInOutCubic(rawOut)
        const total = letters.length
        const vhPx = window.innerHeight / 100
        const vwPx = window.innerWidth / 100
        for (let i = 0; i < total; i++) {
          const el = charRefs.current[i]
          if (!el) continue
          const wave = isMobile ? 0 : Math.sin(clamp(p / 0.72) * Math.PI * 2 + i * 0.24) * 3.0 * (1 - rawOut)
          const v = getCornerVector(i)
          const tx = (v.tx * vwPx * cornerEase).toFixed(1)
          const ty = (v.ty * vhPx * cornerEase + wave).toFixed(1)
          const rz = (v.rz * cornerEase).toFixed(1)
          const s = lerp(1.0, isMobile ? 2.0 : 2.6, cornerEase).toFixed(3)
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateZ(${rz}deg) scale(${s})`
          el.style.opacity = `${lerp(1, 0, easeInOutSine(range(rawOut, 0.42, 0.96))).toFixed(3)}`
        }

        // Subtle silky breathing tilt on desktop
        if (titleLineRef.current && !isMobile) {
          const skew = (Math.sin(p * Math.PI * 2) * -1.8 * (1 - rawOut)).toFixed(2)
          titleLineRef.current.style.transform = `scale(1, 1.32) skewX(${skew}deg)`
        }

        // 6) Title reveals smoothly after opening Munnar beat
        if (copyRef.current) {
          const revealIn = easeOutQuint(range(p, 0.06, 0.26))
          const breathe = lerp(0.9, 1.04, easeInOutSine(range(p, 0.06, 0.72)))
          const yOffset = lerp(24, 0, revealIn)
          copyRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`
          copyRef.current.style.opacity = `${revealIn.toFixed(3)}`
        }

        // 7) Master progress bar locked 1:1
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
    }

    // Pre-decode all 6 scene images so transitions never hitch or pop mid-flight
    const decodeAll = Promise.allSettled(
      SCENES.map((s) => {
        const img = new Image()
        img.src = s.src
        return img.decode ? img.decode() : new Promise((r) => { img.onload = r; img.onerror = r })
      })
    )
    const maxWait = new Promise((r) => setTimeout(r, PRELOAD_TIMEOUT_MS))
    Promise.race([decodeAll, maxWait]).then(startTimeline)

    return () => {
      cancelled = true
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
      aria-label="Kerala Trip Buddy intro"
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
        <div className="intro-loader__wave intro-loader__wave--a" ref={waveARef} style={{ zIndex: 22 }} aria-hidden="true" />
        <div className="intro-loader__wave intro-loader__wave--b" ref={waveBRef} style={{ zIndex: 22 }} aria-hidden="true" />
        <div className="intro-loader__wave intro-loader__wave--c" ref={waveCRef} style={{ zIndex: 22 }} aria-hidden="true" />
        <div className="intro-loader__wave intro-loader__wave--d" ref={waveDRef} style={{ zIndex: 22 }} aria-hidden="true" />
        <div className="intro-loader__grain" style={{ zIndex: 23 }} aria-hidden="true" />
        <div className="intro-loader__sheen" ref={sheenRef} style={{ zIndex: 24, opacity: 0 }} aria-hidden="true" />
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

      {/* Giant single-line uppercase brand text (hidden initially, reveals smoothly, splits to 4 corners) */}
      <div
        className="intro-loader__copy intro-loader__copy--float"
        ref={copyRef}
        style={{ zIndex: 30, opacity: 0, transform: 'translate3d(0, 24px, 0) scale(0.9)' }}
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
