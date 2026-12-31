import { useEffect, useRef, useState } from 'react'
import { heroSlides } from '../data/siteData'
import { createIntroWebGL2 } from './introWebGL2'

const BRAND_TEXT = 'KERALA TRIP BUDDY'
const TOTAL_DURATION_MS = 2450 // snappy cinematic rhythm across 6 scenes + smooth reveal
const FIRST_FRAME_TIMEOUT_MS = 220 // max wait for frame 0 decode before starting smoothly
const REVEAL_START = 0.72
const SCROLL_RELEASE_AT = 0.78
const STATE_LEN = 54
const PI = 3.141592653589793
const DEG_TO_RAD = 0.017453292519943295
const SPAN = 0.2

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

// Exact JS mirror of the Blood WASM 54-slot contract; used only if WASM fails to load.
function computeFallbackState(elapsedMs, durationMs, isMobile, out) {
  const p = clamp(elapsedMs / Math.max(durationMs, 1))
  const seqP = clamp(p / REVEAL_START)
  const active = Math.min(5, Math.floor(seqP * 6))
  const from = active === 0 ? 0 : active - 1
  const to = active
  const rawT = active === 0 ? 0 : range(seqP, (active - 1) * SPAN, active * SPAN)
  const transT = easeInOutCubic(rawT)

  const sceneDrift = (idx) => {
    if (idx === 0) return 1
    const start = (idx - 1) * SPAN
    return easeInOutSine(range(seqP, start, Math.min(1, idx * SPAN + SPAN * 1.1)))
  }
  const sceneScale = (idx) => {
    const scene = SCENES[idx]
    if (idx === 0) return lerp(scene.fromScale, scene.toScale, easeInOutSine(range(seqP, 0, SPAN * 1.4)))
    return lerp(scene.fromScale, scene.toScale, sceneDrift(idx))
  }
  const sceneDim = (idx) => {
    if (idx === 0) return lerp(1, 0.78, range(seqP, SPAN * 0.5, SPAN * 1.4))
    if (idx < 5) return lerp(1, 0.82, range(seqP, idx * SPAN, (idx + 0.9) * SPAN))
    return 1
  }

  const d1 = sceneDrift(1)
  const d2 = sceneDrift(2)
  const d5 = sceneDrift(5)
  const fromOx = from === 1 ? -0.035 * (1 - d1) : 0
  const fromOy = from === 2 ? 0.035 * (1 - d2) : 0
  const toOx = to === 1 ? -0.035 * (1 - d1) : to === 5 ? 0.045 * (1 - d5) : 0
  const toOy = to === 2 ? 0.035 * (1 - d2) : 0
  const toRot = to === 5 ? -DEG_TO_RAD * (1 - d5) : 0

  const opening = p >= REVEAL_START ? 1 : 0
  const stageAlpha = p >= REVEAL_START ? 1 - easeInOutSine(range(p, REVEAL_START, REVEAL_START + 0.05)) : 1
  const curtainSlide = 1.02 * easeInOutCubic(range(p, REVEAL_START, 1))
  const waveFade = 1 - easeInOutSine(range(p, REVEAL_START, 0.94))
  const sheenT = range(p, 0.58, 0.78)
  const flashT = range(p, 0.70, 0.84)
  const revealIn = easeOutQuint(range(p, 0.04, 0.22))
  const fadeOut = easeInOutSine(range(p, 0.62, 0.80))

  out[0] = p
  out[1] = seqP
  out[2] = active
  out[3] = from
  out[4] = to
  out[5] = active
  out[6] = transT
  out[7] = sceneScale(from)
  out[8] = sceneScale(to)
  out[9] = fromOx
  out[10] = fromOy
  out[11] = toOx
  out[12] = toOy
  out[13] = toRot
  out[14] = sceneDim(from)
  out[15] = sceneDim(to)
  out[16] = opening
  out[17] = stageAlpha
  out[18] = curtainSlide
  out[19] = waveFade
  out[20] = 1.6 * lerp(-0.62, 0.62, p)
  out[21] = 1.7 * Math.sin(p * PI * 3.0) * 0.14
  out[22] = (Math.sin(p * PI * 2.0) * 10 - 14) * DEG_TO_RAD
  out[23] = 0.68 * waveFade
  out[24] = 1.6 * lerp(0.58, -0.58, p)
  out[25] = 1.7 * Math.cos(p * PI * 2.6) * 0.16
  out[26] = (Math.cos(p * PI * 2.2) * 9 + 12) * DEG_TO_RAD
  out[27] = 0.52 * waveFade
  out[28] = 1.6 * Math.sin(p * PI * 2.4) * 0.18
  out[29] = 1.7 * lerp(-0.56, 0.56, p)
  out[30] = (Math.sin(p * PI * 1.8) * 12 + 24) * DEG_TO_RAD
  out[31] = 0.46 * waveFade
  out[32] = 1.6 * Math.cos(p * PI * 2.8) * 0.20
  out[33] = 1.7 * lerp(0.56, -0.56, p)
  out[34] = (Math.cos(p * PI * 2.0) * 11 - 22) * DEG_TO_RAD
  out[35] = 0.44 * waveFade
  out[36] = lerp(-1.3, 1.3, easeInOutSine(sheenT))
  out[37] = Math.sin(sheenT * PI) * 0.42
  out[38] = Math.sin(flashT * PI) * 0.14
  out[39] = 1 - easeInOutSine(range(p, 0.64, 0.76))
  out[40] = lerp(1.0, 1.05, easeInOutSine(range(p, 0.62, 0.76)))
  out[41] = lerp(16, 0, revealIn) - lerp(0, 6, fadeOut)
  out[42] = lerp(0.96, 1.03, easeInOutSine(range(p, 0.04, 0.80)))
  out[43] = revealIn * (1 - fadeOut)
  out[44] = 1 - easeInOutSine(range(p, 0.88, 1.0))
  out[45] = (opening ? 1 : 0) | (p >= SCROLL_RELEASE_AT ? 2 : 0) | (p >= 1 ? 4 : 0)
  out[46] = isMobile ? 1 : 0
  out[47] = 6
  for (let c = 0; c < 6; c++) out[48 + c] = clamp((seqP - c / 6) * 6)
  return out
}

export default function IntroLoader() {
  const [mounted, setMounted] = useState(shouldShowIntro)

  const rootRef = useRef(null)
  const canvasRef = useRef(null)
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

    // Engine state (disposed on finish/unmount)
    let renderer = null
    let webglActive = false
    let wasmExports = null
    let wasmScratchPtr = 0
    let wasmView = null
    let lastMemoryBuffer = null
    const fallbackState = new Float32Array(STATE_LEN)
    const uploaded = new Array(SCENES.length).fill(false)

    const setEngineAttr = (value) => {
      rootRef.current?.setAttribute('data-intro-engine', value)
    }
    setEngineAttr('fallback')

    const cleanupEngine = () => {
      if (renderer) {
        renderer.dispose()
        renderer = null
      }
      webglActive = false
      if (wasmExports && wasmScratchPtr && typeof wasmExports.blood_free === 'function') {
        try {
          wasmExports.blood_free(wasmScratchPtr, STATE_LEN * 4)
        } catch {
          // ignore allocator shutdown errors
        }
      }
      wasmExports = null
      wasmView = null
      wasmScratchPtr = 0
    }

    const useDomMode = () => {
      if (!renderer && !webglActive) {
        setEngineAttr('fallback')
        return
      }
      webglActive = false
      rootRef.current?.classList.remove('is-webgl2')
      setEngineAttr('fallback')
      if (renderer) {
        renderer.dispose()
        renderer = null
      }
      // If CORS blocked texture upload, retry DOM images without the CORS attribute.
      for (let i = 0; i < SCENES.length; i++) {
        const el = kfRefs.current[i]
        if (!el) continue
        if (!uploaded[i] && el.getAttribute('crossorigin') === 'anonymous') {
          el.removeAttribute('crossorigin')
          el.src = SCENES[i].src
        }
      }
    }

    if (canvasRef.current) {
      try {
        renderer = createIntroWebGL2(canvasRef.current, SCENES.length, useDomMode)
      } catch {
        renderer = null
      }
      if (renderer) {
        webglActive = true
        rootRef.current?.classList.add('is-webgl2')
        setEngineAttr('blood-wasm-webgl2')
      }
    }

    // Load the freestanding Blood WASM timeline; JS fallback keeps frame 0 on time.
    const loadWasm = async () => {
      try {
        const url = `${import.meta.env.BASE_URL}wasm/intro_engine.wasm`
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const type = res.headers.get('content-type') || ''
        let result
        if (typeof WebAssembly.instantiateStreaming === 'function' && type.includes('wasm')) {
          result = await WebAssembly.instantiateStreaming(res, {})
        } else {
          result = await WebAssembly.instantiate(await res.arrayBuffer(), {})
        }
        if (cancelled) return
        const ex = result.instance?.exports || result.exports
        if (!ex || typeof ex.ktb_intro_step !== 'function' || typeof ex.blood_alloc !== 'function' || !ex.memory) {
          throw new Error('missing expected WASM exports')
        }
        ex.__wasm_call_ctors?.()
        wasmExports = ex
        wasmScratchPtr = ex.blood_alloc(STATE_LEN * 4, 16) >>> 0
        wasmView = new Float32Array(ex.memory.buffer, wasmScratchPtr, STATE_LEN)
        lastMemoryBuffer = ex.memory.buffer
        rootRef.current?.setAttribute('data-intro-timeline', 'wasm')
      } catch (err) {
        console.warn('[intro] Blood WASM unavailable, using JS timeline fallback:', err)
        rootRef.current?.setAttribute('data-intro-timeline', 'js')
      }
    }
    rootRef.current?.setAttribute('data-intro-timeline', 'js')
    loadWasm()

    const getState = (elapsedMs, isMobile) => {
      if (wasmExports && wasmView && wasmScratchPtr) {
        if (lastMemoryBuffer !== wasmExports.memory.buffer) {
          wasmView = new Float32Array(wasmExports.memory.buffer, wasmScratchPtr, STATE_LEN)
          lastMemoryBuffer = wasmExports.memory.buffer
        }
        const written = wasmExports.ktb_intro_step(
          elapsedMs,
          TOTAL_DURATION_MS,
          isMobile ? 1 : 0,
          wasmScratchPtr,
          STATE_LEN,
        )
        if (written === STATE_LEN) return wasmView
      }
      return computeFallbackState(elapsedMs, TOTAL_DURATION_MS, isMobile, fallbackState)
    }

    const onResize = () => {
      renderer?.resize(window.innerWidth, window.innerHeight, window.innerWidth <= 768)
    }
    window.addEventListener('resize', onResize)

    const releaseScroll = () => {
      document.body.style.overflow = prevOverflow
      if (window.__lenis) window.__lenis.start()
    }

    const finish = () => {
      if (completedRef.current) return
      completedRef.current = true
      introPlayedThisLoad = true
      cleanupEngine()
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
      // Never risk a blank first frame: decode CORS texture 0 before GPU mode begins.
      if (webglActive && !uploaded[0]) useDomMode()
      let elapsedMs = 0
      let lastNow = performance.now()

      const render = (now) => {
        if (cancelled) return
        // Clamp frame delta so background-tab wakes never cause a jarring jump
        const dtMs = Math.min(48, Math.max(0, now - lastNow))
        lastNow = now
        elapsedMs += dtMs

        const isMobile = window.innerWidth <= 768
        const s = getState(elapsedMs, isMobile)
        const p = s[0]
        const seqP = s[1]
        const activeSceneIdx = Math.round(s[2])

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
          tick.style.transform = `scaleX(${s[48 + c].toFixed(4)})`
        }

        if (webglActive && renderer) {
          renderer.render(s)
        } else {
          // DOM/CSS fallback: original compositing path, unchanged for parity.
          const span = 1 / (count - 1)

          // 1) Continuous silky Ken Burns + easeInOutCubic transitions across all 6 scenes
          for (let i = 0; i < count; i++) {
            const el = kfRefs.current[i]
            if (!el) continue
            const scene = SCENES[i]

            if (i === 0) {
              const scale = lerp(scene.fromScale, scene.toScale, easeInOutSine(range(seqP, 0, span * 1.4)))
              const dim = lerp(1, 0.78, range(seqP, span * 0.5, span * 1.4))
              el.style.opacity = `${dim.toFixed(3)}`
              el.style.visibility = 'visible'
              el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`
              continue
            }

            const start = (i - 1) * span
            const end = i * span
            const rawT = range(seqP, start, end)
            const t = easeInOutCubic(rawT)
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
          const hudOpacity = `${s[39].toFixed(3)}`
          if (hudRef.current) hudRef.current.style.opacity = hudOpacity
          if (chaptersRef.current) chaptersRef.current.style.opacity = hudOpacity
          if (progressWrapRef.current) progressWrapRef.current.style.opacity = hudOpacity
          if (frameRef.current) {
            frameRef.current.style.transform = `translate3d(0, 0, 0) scale(${s[40].toFixed(4)})`
            frameRef.current.style.opacity = hudOpacity
          }

          // 3) Smooth theatrical split-curtain reveal into the live hero (0.72 -> 1.0)
          const opening = s[16] >= 0.5
          if (opening) {
            if (stageRef.current) stageRef.current.style.opacity = `${s[17].toFixed(3)}`
            if (curtainWrapRef.current) curtainWrapRef.current.style.opacity = '1'
            const slidePct = (s[18] * 100).toFixed(2)
            if (curtainLeftRef.current) curtainLeftRef.current.style.transform = `translate3d(-${slidePct}%, 0, 0)`
            if (curtainRightRef.current) curtainRightRef.current.style.transform = `translate3d(${slidePct}%, 0, 0)`
          } else {
            if (stageRef.current) stageRef.current.style.opacity = '1'
            if (curtainWrapRef.current) curtainWrapRef.current.style.opacity = '0'
          }

          // 4) 4-directional glassy wavy glow ribbons flowing across ALL intro images
          if (waveARef.current) {
            waveARef.current.style.transform = `translate3d(${(s[20] * 62.5).toFixed(2)}%, ${(s[21] * 58.82).toFixed(2)}%, 0) rotateZ(${(s[22] / DEG_TO_RAD).toFixed(2)}deg)`
            waveARef.current.style.opacity = `${s[23].toFixed(3)}`
          }
          if (waveBRef.current) {
            waveBRef.current.style.transform = `translate3d(${(s[24] * 62.5).toFixed(2)}%, ${(s[25] * 58.82).toFixed(2)}%, 0) rotateZ(${(s[26] / DEG_TO_RAD).toFixed(2)}deg)`
            waveBRef.current.style.opacity = `${s[27].toFixed(3)}`
          }
          if (waveCRef.current) {
            waveCRef.current.style.transform = `translate3d(${(s[28] * 62.5).toFixed(2)}%, ${(s[29] * 58.82).toFixed(2)}%, 0) rotateZ(${(s[30] / DEG_TO_RAD).toFixed(2)}deg)`
            waveCRef.current.style.opacity = `${s[31].toFixed(3)}`
          }
          if (waveDRef.current) {
            waveDRef.current.style.transform = `translate3d(${(s[32] * 62.5).toFixed(2)}%, ${(s[33] * 58.82).toFixed(2)}%, 0) rotateZ(${(s[34] / DEG_TO_RAD).toFixed(2)}deg)`
            waveDRef.current.style.opacity = `${s[35].toFixed(3)}`
          }

          // Luminous diagonal sheen sweep + soft warm radial flash at crack moment
          if (sheenRef.current) {
            sheenRef.current.style.transform = `translate3d(${(s[36] * 100).toFixed(1)}%, 0, 0)`
            sheenRef.current.style.opacity = `${s[37].toFixed(3)}`
          }
          if (flashRef.current) flashRef.current.style.opacity = `${s[38].toFixed(3)}`
        }

        // 5) Brand title reveals calmly in place, breathes gently, and fades out cleanly before the reveal clears
        if (copyRef.current) {
          copyRef.current.style.transform = `translate3d(0, ${s[41].toFixed(1)}px, 0) scale(${s[42].toFixed(4)})`
          copyRef.current.style.opacity = `${s[43].toFixed(3)}`
        }

        // 7) Master progress bar locked 1:1
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`
        }

        // Seamless tail unmount: fade the whole overlay to 0 before setMounted(false)
        if (rootRef.current) {
          rootRef.current.style.opacity = `${s[44].toFixed(3)}`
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
      img.crossOrigin = 'anonymous'
      img.src = src
      if (img.decode) return img.decode().then(() => img).catch(() => null)
      return new Promise((r) => { img.onload = () => r(img); img.onerror = () => r(null) })
    }

    const prepareScene = (i) => decodeImage(SCENES[i].src).then((img) => {
      if (cancelled || !img) return null
      if (renderer) {
        if (!renderer.uploadTexture(i, img)) {
          if (i === 0) useDomMode()
        } else {
          uploaded[i] = true
        }
      }
      return img
    })

    // Decode remaining scenes and the live hero's first frame in parallel — never blocks frame 0
    Promise.allSettled([
      ...SCENES.slice(1).map((_, i) => prepareScene(i + 1)),
      decodeImage(heroSlides[0].image),
    ])

    // Start the timeline as soon as SCENES[0] is decoded or after a 220ms cap
    const firstFrame = prepareScene(0)
    const firstFrameWait = new Promise((r) => { timeoutId = setTimeout(r, FIRST_FRAME_TIMEOUT_MS) })
    Promise.race([firstFrame, firstFrameWait]).then(startTimeline)

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      clearTimeout(timeoutId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKeyDown)
      cleanupEngine()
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
      <canvas className="intro-loader__canvas" ref={canvasRef} aria-hidden="true" />
      <div className="intro-loader__stage" ref={stageRef}>
        {SCENES.map((scene, i) => (
          <img
            key={scene.src}
            ref={(el) => { kfRefs.current[i] = el }}
            src={scene.src}
            alt=""
            className="intro-loader__video"
            crossOrigin="anonymous"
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
