import { useEffect, useRef, useState } from 'react'

const TOTAL_DURATION_MS = 2600
const REVEAL_START = 0.76
const SCROLL_RELEASE_AT = 0.80

// Plays on every full page load/reload of "/"; skips only in-app SPA navigation back to "/".
let introPlayedThisLoad = false

const U = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=78&fm=webp`

// 9 iconic Kerala & India destinations fanning in clean 3D perspective: left -> center -> right.
const FAN_CARDS = [
  { place: 'Andaman', region: 'Island Reefs', src: U('photo-1589308078059-be1415eab4c3'), slot: -4 },
  { place: 'Goa', region: 'Palm Shores', src: U('photo-1512343879784-a960bf40e7f2'), slot: -3 },
  { place: 'Jaipur', region: 'Rajasthan', src: U('photo-1599661046827-dacff0c0f09a'), slot: -2 },
  { place: 'Munnar', region: 'Kerala Hills', src: U('photo-1673118857603-6ded0315bc4f'), slot: -1 },
  { place: 'Alleppey', region: 'Kerala Backwaters', src: U('photo-1593693411515-c20261bcad6e'), slot: 0 },
  { place: 'Ladakh', region: 'Himalayas', src: U('photo-1581793745862-99fde7fa73d2'), slot: 1 },
  { place: 'Kashmir', region: 'Dal Lake', src: U('photo-1595815771614-ade9d652a65d'), slot: 2 },
  { place: 'Varanasi', region: 'Sacred Ghats', src: U('photo-1571536802807-30451e3955d8'), slot: 3 },
  { place: 'Varkala', region: 'Arabian Cliffs', src: U('photo-1697193375091-f9bfe3d7ed7b'), slot: 4 },
]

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
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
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
  const fanRef = useRef(null)
  const cardRefs = useRef([])
  const headerRef = useRef(null)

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
    let pointerTargetX = 0
    let pointerTargetY = 0
    let pointerX = 0
    let pointerY = 0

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
    const onPointerMove = (e) => {
      pointerTargetX = clamp((e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1, -1, 1)
      pointerTargetY = clamp((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1, -1, 1)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let elapsedMs = 0
    let lastNow = performance.now()

    const render = (now) => {
      if (cancelled) return
      const dtMs = Math.min(48, Math.max(0, now - lastNow))
      lastNow = now
      elapsedMs += dtMs

      const p = clamp(elapsedMs / TOTAL_DURATION_MS)
      const fanIn = easeOutQuint(range(p, 0.04, 0.44))
      const glide = easeInOutCubic(range(p, 0.42, REVEAL_START))
      const revealT = easeInOutCubic(range(p, REVEAL_START, 1))

      pointerX = lerp(pointerX, pointerTargetX, 0.08)
      pointerY = lerp(pointerY, pointerTargetY, 0.08)

      if (p >= REVEAL_START && !revealingRef.current) {
        revealingRef.current = true
        document.documentElement.dataset.intro = 'revealing'
        rootRef.current?.classList.add('is-exiting')
      }
      if (p >= SCROLL_RELEASE_AT && !scrollReleasedRef.current) {
        scrollReleasedRef.current = true
        releaseScroll()
      }

      // Header lockup enters cleanly, then lifts away as the center card opens into the hero.
      if (headerRef.current) {
        const headerIn = easeOutCubic(range(p, 0.02, 0.24))
        const headerOut = easeInOutCubic(range(p, 0.68, 0.84))
        const y = lerp(18, 0, headerIn) - lerp(0, 22, headerOut)
        headerRef.current.style.opacity = (headerIn * (1 - headerOut)).toFixed(3)
        headerRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
      }

      // Whole 3D fan responds gently to pointer tilt and advances smoothly on reveal.
      if (fanRef.current) {
        const rx = (-pointerY * 5 + lerp(6, 0, fanIn)).toFixed(2)
        const ry = (pointerX * 7 + lerp(-8, 0, fanIn)).toFixed(2)
        const tz = lerp(-60, 0, fanIn) + lerp(0, 140, revealT)
        fanRef.current.style.transform = `perspective(1400px) translate3d(0, 0, ${tz.toFixed(1)}px) rotateX(${rx}deg) rotateY(${ry}deg)`
      }

      const compact = window.innerWidth < 768
      const spreadX = compact ? 74 : Math.min(148, window.innerWidth * 0.105)

      for (let i = 0; i < FAN_CARDS.length; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        const slot = FAN_CARDS[i].slot
        const absSlot = Math.abs(slot)

        // Staggered 3D fan-out from center stack, then side cards gracefully recede while center zooms to reveal.
        const stagger = easeOutQuint(clamp((fanIn - absSlot * 0.06) / (1 - absSlot * 0.06)))
        const x = slot * spreadX * stagger * (1 + glide * 0.10)
        const y = absSlot * absSlot * (compact ? 4.5 : 5.5) * stagger + lerp(28, 0, stagger)
        const z = -absSlot * (compact ? 58 : 78) * stagger + (slot === 0 ? lerp(0, 260, revealT) : -lerp(0, 180, revealT))
        const rotY = -slot * (compact ? 9 : 10.5) * stagger
        const rotZ = slot * (compact ? 1.8 : 2.3) * stagger
        const scale = slot === 0 ? lerp(0.92, 1.0, stagger) + lerp(0, 0.34, revealT) : lerp(0.86, 1.0, stagger)

        const sideFade = slot === 0 ? 1 - easeInOutCubic(range(p, 0.80, 0.96)) : 1 - easeInOutCubic(range(p, 0.72, 0.88))
        const alpha = stagger * sideFade

        el.style.opacity = alpha.toFixed(3)
        el.style.zIndex = String(10 - absSlot)
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`
      }

      if (rootRef.current) {
        const rootAlpha = 1 - easeInOutCubic(range(p, 0.82, 1.0))
        rootRef.current.style.opacity = rootAlpha.toFixed(3)
      }

      if (p >= 1) {
        finish()
        return
      }
      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointermove', onPointerMove)
      document.body.style.overflow = prevOverflow
      if (window.__lenis) window.__lenis.start()
      clearIntroAttr()
    }
  }, [mounted])

  if (!mounted) return null

  return (
    <div
      className="intro-loader"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Kerala Trip Buddy intro"
    >
      <div className="intro-loader__backdrop" aria-hidden="true" />

      <div className="intro-loader__shell">
        <header className="intro-loader__header" ref={headerRef} style={{ opacity: 0 }}>
          <h1 className="intro-loader__brand">KERALA TRIP BUDDY</h1>
          <p className="intro-loader__tagline">
            Handpicked escapes from Munnar’s tea hills &amp; Alleppey backwaters to Jaipur, Ladakh &amp; Kashmir.
          </p>
        </header>

        <div className="intro-loader__fan" ref={fanRef} aria-hidden="true">
          {FAN_CARDS.map((card, i) => (
            <div
              key={card.place}
              className={`intro-loader__fancard${card.slot === 0 ? ' is-center' : card.slot > 0 ? ' is-right' : ''}`}
              ref={(el) => { cardRefs.current[i] = el }}
              style={{ opacity: 0 }}
            >
              <img src={card.src} alt="" loading="eager" decoding="async" draggable="false" />
              <div className="intro-loader__fancard-meta">
                <span className="intro-loader__fancard-region">{card.region}</span>
                <span className="intro-loader__fancard-place">{card.place}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
