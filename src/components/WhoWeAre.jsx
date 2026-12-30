import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'framer-motion'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { whoWeAre } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

function AnimatedStat({ value, suffix, label }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    let raf
    const duration = 1400
    const t0 = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * value))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, value])

  return (
    <div ref={ref}>
      <div className="stat-value tnum">{count}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

export default function WhoWeAre() {
  return (
    <section className="section">
      <div className="container">
        <div className="split-section">
          <ScrollReveal y={48}>
            <div className="video-photo">
              <img
                src={whoWeAre.image}
                alt="Coffee estates and misty green hills of Wayanad, Kerala"
                loading="lazy"
                decoding="async"
              />
              <Link
                to="/destinations"
                className="video-play-btn"
                aria-label="Explore Kerala destinations"
                data-cursor="hover"
              >
                <span className="video-play-icon"><ArrowRight /></span>
                Explore Kerala
              </Link>
              <span className="video-photo__badge">
                <ShieldCheck /> {whoWeAre.badge}
              </span>
            </div>
          </ScrollReveal>

          <div>
            <ScrollReveal>
              <SectionBadge>{whoWeAre.pill}</SectionBadge>
              <h2 className="section-title section-title--left" style={{ marginTop: 24 }}>
                {whoWeAre.title}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
                {whoWeAre.paragraphs.map((p) => (
                  <p className="body-text" key={p.slice(0, 30)}>{p}</p>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div className="stats-row">
                {whoWeAre.stats.map((stat) => (
                  <AnimatedStat key={stat.label} {...stat} />
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.15} style={{ marginTop: 36 }}>
              <Link to="/about" className="pill-btn" data-cursor="hover">
                Discover More <ArrowRight />
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  )
}
