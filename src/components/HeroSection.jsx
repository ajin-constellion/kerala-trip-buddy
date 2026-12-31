import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion'
import { heroSlides, heroTrust } from '../data/siteData'
import { EASE } from './ScrollReveal'

const CARD_STEP = 282
const TRANSITION_DURATION = 1.0

function SplitTitle({ text }) {
  return (
    <motion.h1
      className="ferro-title"
      aria-label={text}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <span className="ferro-title-row">
        <span className="ferro-title-line">
          {text.split('').map((char, i) => (
            <motion.span
              key={`${text}-${i}`}
              className="ferro-char"
              variants={{
                hidden: { y: '110%', opacity: 0 },
                visible: {
                  y: '0%',
                  opacity: 1,
                  transition: {
                    duration: 0.68,
                    delay: 0.34 + i * 0.024,
                    ease: EASE,
                  },
                },
                exit: {
                  y: '-115%',
                  opacity: 0,
                  transition: {
                    duration: 0.42,
                    delay: i * 0.012,
                    ease: EASE,
                  },
                },
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          ))}
        </span>
      </span>
    </motion.h1>
  )
}

export default function HeroSection() {
  const [active, setActive] = useState(0)
  const [baseImage, setBaseImage] = useState(heroSlides[0].image)
  const [expanding, setExpanding] = useState(null)
  const [seq, setSeq] = useState(0)
  const [maxDrag, setMaxDrag] = useState(0)

  const rootRef = useRef(null)
  const cardsRef = useRef(null)
  const trackRef = useRef(null)
  const cardElsRef = useRef([])
  const pointerDownX = useRef(0)
  const trackAnimRef = useRef(null)
  const activeRef = useRef(0)
  const cardStepRef = useRef(CARD_STEP)
  const carX = useMotionValue(0)

  activeRef.current = active
  const slide = heroSlides[active]

  const measureCardRect = useCallback((index) => {
    const root = rootRef.current
    const card = cardElsRef.current[index]
    if (!root) return null
    const rootRect = root.getBoundingClientRect()

    if (card) {
      const r = card.getBoundingClientRect()
      // Only use card rect if it is at least partially inside the hero viewport
      if (r.width > 0 && r.height > 0 && r.right > rootRect.left && r.left < rootRect.right) {
        return {
          left: r.left - rootRect.left,
          top: r.top - rootRect.top,
          width: r.width,
          height: r.height,
        }
      }
    }

    // Fallback to the visible carousel starting slot
    const cardsBox = cardsRef.current?.getBoundingClientRect()
    if (cardsBox) {
      return {
        left: cardsBox.left - rootRect.left,
        top: cardsBox.top - rootRect.top,
        width: 270,
        height: cardsBox.height || 215,
      }
    }

    return {
      left: rootRect.width * 0.4,
      top: rootRect.height - 243,
      width: 270,
      height: 215,
    }
  }, [])

  const goTo = useCallback(
    (index) => {
      const curr = activeRef.current
      const next = (index + heroSlides.length) % heroSlides.length
      if (next === curr) return

      const fromRect = measureCardRect(next)
      const nextImage = heroSlides[next].image

      // Commit the previous active slide as the base layer behind the new expansion
      setBaseImage(heroSlides[curr].image)
      setActive(next)
      setSeq((s) => {
        const nextSeq = s + 1
        setExpanding({
          id: nextSeq,
          image: nextImage,
          from: fromRect,
        })
        return nextSeq
      })
    },
    [measureCardRect]
  )

  // Preload all hero images so card-to-fullscreen expansions never flash
  useEffect(() => {
    heroSlides.forEach((item) => {
      const img = new Image()
      img.src = item.image
    })
  }, [])

  useEffect(() => {
    const measure = () => {
      const el = cardsRef.current
      const firstCard = cardElsRef.current[0]
      if (!el) return
      const cardW = firstCard ? firstCard.getBoundingClientRect().width : 270
      const gap = 12
      cardStepRef.current = cardW + gap
      const contentWidth = heroSlides.length * cardW + (heroSlides.length - 1) * gap
      setMaxDrag(Math.max(0, contentWidth - el.clientWidth + 24))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Keep the carousel moving smoothly in sync with the expanding slide
  useEffect(() => {
    if (maxDrag <= 0) return
    if (trackAnimRef.current) trackAnimRef.current.stop()
    const target = Math.min(0, Math.max(-maxDrag, -active * cardStepRef.current))
    trackAnimRef.current = animate(carX, target, {
      duration: TRANSITION_DURATION,
      ease: EASE,
    })
    return () => {
      if (trackAnimRef.current) trackAnimRef.current.stop()
    }
  }, [active, maxDrag, carX])

  return (
    <section className="hero-shell" aria-label="Featured destinations">
      <div className="ferro-root ferro-show-progress" ref={rootRef}>
        <div className="ferro-stage" aria-hidden="true">
          {/* Base full-screen background (current settled image) */}
          <img
            src={baseImage}
            alt=""
            className="ferro-bg"
            style={{ zIndex: 1 }}
            fetchPriority="high"
            decoding="async"
            draggable="false"
          />

          {/* Expanding card-to-fullscreen layer: literal clip-path on desktop, flicker-free GPU fade+zoom on mobile */}
          {expanding && expanding.from && (() => {
            const rootW = rootRef.current?.clientWidth || window.innerWidth || 1
            const rootH = rootRef.current?.clientHeight || window.innerHeight || 1
            const isMobile = rootW <= 768
            const top = Math.max(0, expanding.from.top)
            const left = Math.max(0, expanding.from.left)
            const right = Math.max(0, rootW - (expanding.from.left + expanding.from.width))
            const bottom = Math.max(0, rootH - (expanding.from.top + expanding.from.height))
            return (
              <motion.div
                key={expanding.id}
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 4,
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0)',
                  willChange: isMobile ? 'opacity' : 'clip-path',
                }}
                initial={
                  isMobile
                    ? { opacity: 0 }
                    : { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 28px)` }
                }
                animate={
                  isMobile
                    ? { opacity: 1 }
                    : { clipPath: 'inset(0px 0px 0px 0px round 0px)' }
                }
                transition={{ duration: TRANSITION_DURATION, ease: EASE }}
                onAnimationComplete={() => {
                  setBaseImage(expanding.image)
                  // Defer unmounting by 1 RAF so the new base image is painted before the overlay clears
                  requestAnimationFrame(() => {
                    setExpanding((curr) => (curr && curr.id === expanding.id ? null : curr))
                  })
                }}
              >
                <motion.img
                  src={expanding.image}
                  alt=""
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    display: 'block',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    willChange: 'transform',
                  }}
                  initial={{ scale: isMobile ? 1.05 : 1.07 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: TRANSITION_DURATION, ease: EASE }}
                  decoding="async"
                  draggable="false"
                />
              </motion.div>
            )
          })()}
        </div>

        <div className="ferro-trust-fade" aria-hidden="true" />

        <div className="ferro-content">
          <div className="ferro-title-wrap">
            <AnimatePresence initial={false}>
              <SplitTitle key={slide.title} text={slide.title} />
            </AnimatePresence>
          </div>

          <div className="ferro-tagline">
            <div className="ferro-meta-inner">
              <AnimatePresence initial={false}>
                <motion.span
                  key={slide.tagline}
                  className="ferro-meta-text"
                  initial={{ y: '115%', opacity: 0 }}
                  animate={{
                    y: '0%',
                    opacity: 1,
                    transition: { duration: 0.62, delay: 0.4, ease: EASE },
                  }}
                  exit={{
                    y: '-115%',
                    opacity: 0,
                    transition: { duration: 0.36, ease: EASE },
                  }}
                >
                  {slide.tagline}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="ferro-button-link ferro-custom-cta-link">
              <Link to="/contact" className="pill-btn ferro-cta ferro-cta--primary" data-cursor="hover">
                Book Now{' '}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link to={slide.link} className="pill-btn ferro-cta ferro-cta--secondary" data-cursor="hover">
                Plan your trip{' '}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="ferro-trust">
            <div className="ferro-trust-avatars">
              <div className="ferro-trust-faces">
                {heroTrust.avatars.map((src) => (
                  <img key={src} className="ferro-trust-avatar" src={src} alt="" decoding="async" draggable="false" />
                ))}
              </div>
              <span className="ferro-trust-count">{heroTrust.count}</span>
            </div>
            <p className="ferro-trust-quote">{heroTrust.quote}</p>
          </div>

          <div className="ferro-cards" ref={cardsRef}>
            <motion.div
              className="ferro-track"
              style={{ x: carX }}
              drag="x"
              dragConstraints={{ left: -maxDrag, right: 0 }}
              dragElastic={0.12}
              whileTap={{ cursor: 'grabbing' }}
              onDragStart={() => {
                if (trackAnimRef.current) trackAnimRef.current.stop()
              }}
              onPointerDown={(e) => { pointerDownX.current = e.clientX }}
            >
              {heroSlides.map((item, i) => (
                <div
                  key={item.title}
                  ref={(el) => { cardElsRef.current[i] = el }}
                  className={`ferro-card${i === active ? ' is-active' : ''}`}
                  data-cursor="hover"
                  style={{
                    opacity: i === active ? 1 : 0.86,
                    transition: 'opacity 0.5s ease, transform 0.5s ease',
                  }}
                >
                  <button
                    type="button"
                    aria-label={`Show ${item.title}`}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 4,
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                    }}
                    onClick={(e) => {
                      if (Math.abs(e.clientX - pointerDownX.current) > 8) {
                        e.preventDefault()
                        return
                      }
                      goTo(i)
                    }}
                  />
                  <div className="ferro-card-img" style={{ backgroundImage: `url("${item.image}")` }} />
                  {item.popular && <span className="ferro-card-popular">★ POPULAR</span>}
                  <div className="ferro-card-info">
                    <span className="ferro-card-title">{item.title}</span>
                    <span className="ferro-card-cat">{item.category}</span>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          <button
            type="button"
            className="ferro-nav-btn ferro-prev"
            onClick={() => goTo(active - 1)}
            aria-label="Previous slide"
            data-cursor="hover"
          >
            <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
          <button
            type="button"
            className="ferro-nav-btn ferro-next"
            onClick={() => goTo(active + 1)}
            aria-label="Next slide"
            data-cursor="hover"
          >
            <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
        </div>

        <div className="ferro-progress" aria-hidden="true">
          <div
            key={seq}
            className="ferro-progress-fill"
            onAnimationEnd={() => goTo(active + 1)}
          />
        </div>
      </div>
    </section>
  )
}
