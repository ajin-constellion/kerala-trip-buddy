import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { events } from '../data/siteData'
import ScrollReveal, { EASE, SectionBadge } from './ScrollReveal'

export default function UpcomingEvents() {
  const [state, setState] = useState({ index: 0, prev: 0, dir: 1, seq: 0 })
  const { index, prev, dir, seq } = state
  const event = events[index]
  const prevEvent = events[prev]

  const go = (next, explicitDir) => {
    setState((curr) => {
      const target = (next + events.length) % events.length
      if (target === curr.index) return curr
      const direction = explicitDir ?? (next > curr.index ? 1 : -1)
      return { index: target, prev: curr.index, dir: direction, seq: curr.seq + 1 }
    })
  }

  useEffect(() => {
    events.forEach((item) => {
      const bg = new Image()
      bg.src = item.bg
      const thumb = new Image()
      thumb.src = item.thumb
    })
  }, [])

  return (
    <section className="section">
      <div className="container">
        <ScrollReveal className="section-head">
          <SectionBadge>Upcoming Events</SectionBadge>
          <h2 className="section-title">Unforgettable Moments With Unique Events</h2>
        </ScrollReveal>

        <ScrollReveal>
          <div className="event-showcase" role="region" aria-roledescription="carousel" aria-label="Upcoming events">
            {/* Outgoing backdrop drifts smoothly behind incoming image */}
            <motion.img
              key={`prev-${seq}-${prevEvent.slug}`}
              src={prevEvent.bg}
              alt=""
              className="event-showcase__bg"
              style={{ zIndex: 0 }}
              initial={{ scale: 1, x: '0%', opacity: 1 }}
              animate={
                seq === 0
                  ? { scale: 1, x: '0%', opacity: 1 }
                  : { scale: 1.07, x: `${-dir * 4}%`, opacity: 0.55 }
              }
              transition={{ duration: 1.0, ease: EASE }}
              draggable="false"
            />

            {/* Incoming backdrop glides in with 1.0s clip-path wipe + zoom settle */}
            <motion.img
              key={`active-${seq}-${event.slug}`}
              src={event.bg}
              alt=""
              className="event-showcase__bg"
              style={{ zIndex: 1 }}
              initial={
                seq === 0
                  ? { scale: 1, x: '0%', opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
                  : {
                      scale: 1.14,
                      x: `${dir * 6}%`,
                      opacity: 0.4,
                      clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
                    }
              }
              animate={{
                scale: 1,
                x: '0%',
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
              }}
              transition={{ duration: 1.0, ease: EASE }}
              draggable="false"
            />

            <div className="event-showcase__scrim" aria-hidden="true" />

            <div className="event-showcase__card-slot">
              <AnimatePresence initial={false}>
                <motion.div
                  key={event.slug}
                  className="event-showcase__card"
                  initial={{ opacity: 0, y: 28, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -18, scale: 0.97 }}
                  transition={{ duration: 1.0, ease: EASE }}
                >
                  <div className="event-showcase__badges">
                    {event.recommended && <span className="event-badge">★ Recommended</span>}
                    <span className="event-category">{event.category}</span>
                  </div>

                  <h3 className="event-showcase__title">{event.title}</h3>
                  <p className="event-showcase__meta">{event.date} · {event.location}</p>
                  <p className="event-showcase__desc">{event.description}</p>

                  <div className="event-showcase__row">
                    <img className="event-showcase__thumb" src={event.thumb} alt={event.title} loading="lazy" decoding="async" />
                    <div style={{ flex: 1 }}>
                      <div className="event-showcase__price">From <strong className="tnum">{event.price}</strong> per person</div>
                      <Link
                        to={`/events/${event.slug}`}
                        className="pill-btn pill-btn--small"
                        style={{ marginTop: 12 }}
                        data-cursor="hover"
                      >
                        View event <ArrowRight />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="event-showcase__controls">
              <div className="event-dots" role="tablist" aria-label="Choose event">
                {events.map((item, i) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={item.title}
                    className={`event-dot${i === index ? ' is-active' : ''}`}
                    onClick={() => go(i, i > index ? 1 : -1)}
                    data-cursor="hover"
                  />
                ))}
              </div>
              <button type="button" className="event-arrow" onClick={() => go(index - 1, -1)} aria-label="Previous event" data-cursor="hover">
                <ChevronLeft />
              </button>
              <button type="button" className="event-arrow" onClick={() => go(index + 1, 1)} aria-label="Next event" data-cursor="hover">
                <ChevronRight />
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
