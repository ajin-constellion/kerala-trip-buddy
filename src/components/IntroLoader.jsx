import { useEffect, useRef, useState } from 'react'
import { heroSlides } from '../data/siteData'

const BRAND_TEXT = 'KERALA TRIP BUDDY'
const TOTAL_DURATION_MS = 2450 // snappy cinematic rhythm across 6 scenes + smooth reveal
const FIRST_FRAME_TIMEOUT_MS = 220 // max wait for frame 0 decode before starting smoothly
const REVEAL_START = 0.72
const SCROLL_RELEASE_AT = 0.78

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

function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (introPlayedThisLoad) return false
  if (window.location.pathname !== '/') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const lerp = (a, b, t) => a + (b - a) * t
const range = (v, start, end) => clamp((v - start) / (end - start))
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2
const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5)

const clearIntroAttr = () => {
  try {
    delete document.documentElement.dataset.intro
  } catch {
    // ignore if dataset deletion is restricted
  }
}

export default function IntroLoader() {
  const [mounted, setMounted] = useState(shouldShowIntro)

  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const kfRefs = useRef([])
  const curtainWrapRef = useRef(null)
  const curtainLeftRef = useRef(null)
  const curtainRightRef = useRef(null)
  const copyRef = useRef(null)
  const hudRef = useRef(null)
  const frameRef = useRef(null)
  const placeNameRef = useRef(null)
  const chapterNumRef = useRef(null)
  const chaptersRef = useRef(null)
  const tickRefs = useRef([])
  const progressFillRef = useRef(null)
  const progressWrapRef = useRef(null)
  const flashRef = useRef(null)
  const sheenRef = useRef(null)
  const waveARef = useRef(null)
  const waveBRef = useRef(null)
  const waveCRef = useRef(null)
  const waveDRef = useRef(null)

  const activeSceneRef = useRef(-1)
  const completedRef = useRef(false)
  const revealingRef = useRef(false)
  const scrollReleasedRef = useRef(false)

  useEffect(() => {
    if (!mounted) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    if (window.__lenis) {
      window.__lenis.stop()
      window.__lenis.scrollTo(0, { immediate: true })
    }
    document.documentElement.dataset.intro = 'playing'

    let cancelled = false
    let rafId
    let timeoutId

    const releaseScroll = () => {
      document.body.style.overflow = prevOverflow
      if (window.__lenis) window.__lenis.start()
    }

    const finish = () => {
      if (completedRef.current) return
      completedRef.current = true
      introPlayedThisLoad = true
      releaseScroll()
      clearIntroAttr()
      setMounted(false)
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKeyDown)

    const count = SCENES.length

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
        const seqP = clamp(p / REVEAL_START)
        const span = 1 / (count - 1)

        // Coordinate the live homepage handoff via dataset + class, with zero React re-renders
        if (p >= REVEAL_START && !revealingRef.current) {
          revealingRef.current = true
          document.documentElement.dataset.intro = 'revealing'
          rootRef.current?.classList.add('is-exiting')
        }
        if (p >= SCROLL_RELEASE_AT && !scrollReleasedRef.current) {
          scrollReleasedRef.current = true
          releaseScroll()
        }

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
        const hudOut = easeInOutSine(range(p, 0.64, 0.76))
        const hudOpacity = `${(1 - hudOut).toFixed(3)}`
        if (hudRef.current) hudRef.current.style.opacity = hudOpacity
        if (chaptersRef.current) chaptersRef.current.style.opacity = hudOpacity
        if (progressWrapRef.current) progressWrapRef.current.style.opacity = hudOpacity
        if (frameRef.current) {
          const frameScale = lerp(1.0, 1.05, easeInOutSine(range(p, 0.62, 0.76)))
          frameRef.current.style.transform = `translate3d(0, 0, 0) scale(${frameScale.toFixed(4)})`
          frameRef.current.style.opacity = hudOpacity
        }

        // 3) Smooth theatrical split-curtain reveal into the live hero (0.72 -> 1.0)
        const opening = p >= REVEAL_START
        if (opening) {
          // Stage fades softly beneath the full-coverage curtain panels for a seamless handoff
          if (stageRef.current) {
            stageRef.current.style.opacity = `${(1 - easeInOutSine(range(p, REVEAL_START, REVEAL_START + 0.05))).toFixed(3)}`
          }
          if (curtainWrapRef.current) curtainWrapRef.current.style.opacity = '1'

          const openT = easeInOutCubic(range(p, REVEAL_START, 1.0))
          const slidePct = (102 * openT).toFixed(2)
          if (curtainLeftRef.current) {
            curtainLeftRef.current.style.transform = `translate3d(-${slidePct}%, 0, 0)`
          }
          if (curtainRightRef.current) {
            curtainRightRef.current.style.transform = `translate3d(${slidePct}%, 0, 0)`
          }
        } else {
          if (stageRef.current) stageRef.current.style.opacity = '1'
          if (curtainWrapRef.current) curtainWrapRef.current.style.opacity = '0'
        }

        // 4) 4-directional glassy wavy glow ribbons flowing across ALL intro images
        const waveFade = 1 - easeInOutSine(range(p, REVEAL_START, 0.94))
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
          const sheenT = range(p, 0.58, 0.78)
          sheenRef.current.style.transform = `translate3d(${lerp(-130, 130, easeInOutSine(sheenT)).toFixed(1)}%, 0, 0)`
          sheenRef.current.style.opacity = `${(Math.sin(sheenT * Math.PI) * 0.42).toFixed(3)}`
        }
        if (flashRef.current) {
          const flashT = range(p, 0.70, 0.84)
          flashRef.current.style.opacity = `${(Math.sin(flashT * Math.PI) * 0.14).toFixed(3)}`
        }

        // 5) Brand title reveals calmly in place, breathes gently, and fades out cleanly before the reveal clears
        if (copyRef.current) {
          const revealIn = easeOutQuint(range(p, 0.04, 0.22))
          const fadeOut = easeInOutSine(range(p, 0.62, 0.80))
          const breathe = lerp(0.96, 1.03, easeInOutSine(range(p, 0.04, 0.80)))
          const yOffset = lerp(16, 0, revealIn) - lerp(0, 6, fadeOut)
          copyRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`
          copyRef.current.style.opacity = `${(revealIn * (1 - fadeOut)).toFixed(3)}`
        }

        // 7) Master progress bar locked 1:1
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`
        }

        // Seamless tail unmount: fade the whole overlay to 0 before setMounted(false)
        if (rootRef.current) {
          rootRef.current.style.opacity = `${(1 - easeInOutSine(range(p, 0.88, 1.0))).toFixed(3)}`
        }

        if (p >= 1) {
          finish()
          return
        }

        rafId = requestAnimationFrame(render)
      }

      rafId = requestAnimationFrame(render)
    }

    const decodeImage = (src) => {
      const img = new Image()
      img.src = src
      if (img.decode) return img.decode().catch(() => {})
      return new Promise((r) => { img.onload = r; img.onerror = r })
    }

    // Decode remaining scenes and the live hero's first frame in parallel — never blocks frame 0
    Promise.allSettled([
      ...SCENES.slice(1).map((s) => decodeImage(s.src)),
      decodeImage(heroSlides[0].image),
    ])

    // Start the timeline as soon as SCENES[0] is decoded or after a 220ms cap
    const firstFrame = decodeImage(SCENES[0].src)
    const firstFrameWait = new Promise((r) => { timeoutId = setTimeout(r, FIRST_FRAME_TIMEOUT_MS) })
    Promise.race([firstFrame, firstFrameWait]).then(startTimeline)

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      clearTimeout(timeoutId)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      if (window.__lenis) window.__lenis.start()
      clearIntroAttr()
    }
  }, [mounted])

  if (!mounted) return null

  const finalScene = SCENES[SCENES.length - 1].src

  return (
    <div
      className="intro-loader"
      ref={rootRef}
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

      {/* Smooth split-curtain reveal using the final Kovalam shot */}
      <div className="intro-loader__curtains" ref={curtainWrapRef} aria-hidden="true" style={{ opacity: 0 }}>
        <div className="intro-loader__curtain intro-loader__curtain--left" ref={curtainLeftRef}>
          <div
            className="intro-loader__curtain-img intro-loader__curtain-img--left"
            style={{ backgroundImage: `url("${finalScene}")` }}
          />
          <div className="intro-loader__curtain-scrim" />
        </div>
        <div className="intro-loader__curtain intro-loader__curtain--right" ref={curtainRightRef}>
          <div
            className="intro-loader__curtain-img intro-loader__curtain-img--right"
            style={{ backgroundImage: `url("${finalScene}")` }}
          />
          <div className="intro-loader__curtain-scrim" />
        </div>
      </div>

      <div className="intro-loader__flash" ref={flashRef} aria-hidden="true" style={{ opacity: 0 }} />

      {/* Centered uppercase brand text: reveals softly and fades out cleanly */}
      <div
        className="intro-loader__copy intro-loader__copy--float"
        ref={copyRef}
        style={{ zIndex: 30, opacity: 0, transform: 'translate3d(0, 16px, 0) scale(0.96)' }}
        aria-hidden="true"
      >
        <div className="intro-loader__title-mask">
          <div className="intro-loader__title-line intro-loader__title-line--single">
            {BRAND_TEXT}
          </div>
        </div>
      </div>

      <div className="intro-loader__progress" ref={progressWrapRef} aria-hidden="true">
        <div
          className="intro-loader__progress-fill"
          ref={progressFillRef}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  )
}
