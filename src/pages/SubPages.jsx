import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Calendar, Check, MapPin, ShieldCheck, Star } from 'lucide-react'
import {
  destinations,
  events,
  faqs,
  footerContent,
  howToBook,
  journal,
  partners,
  tours,
  whoWeAre,
  whyKerala,
} from '../data/siteData'
import SeoHead from '../components/SeoHead'
import ScrollReveal, { EASE, SectionBadge } from '../components/ScrollReveal'

function NotFound({ label }) {
  return (
    <>
      <SeoHead notFound />
      <div className="container page">
        <div className="page-hero">
          <SectionBadge>Kerala Trip Buddy</SectionBadge>
          <h1>{label} not found</h1>
          <p className="body-text">The page you’re looking for may have moved. Let’s get you back to the good part.</p>
          <Link to="/" className="pill-btn"><ArrowLeft /> Back to home</Link>
        </div>
      </div>
    </>
  )
}

function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <span>/</span>
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

/* ---------------- Destinations index ---------------- */
export function DestinationsPage() {
  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Destinations' }]} />
        <SectionBadge>Popular Destinations</SectionBadge>
        <h1>Kerala Escapes Loved By Every Kind Of Traveler</h1>
        <p className="body-text">From misty Munnar tea hills to Alleppey houseboats and Varkala cliffs, explore every Kerala destination and stay available with Kerala Trip Buddy.</p>
      </ScrollReveal>

      <div className="card-grid card-grid--4">
        {destinations.map((d, i) => (
          <ScrollReveal key={d.slug} delay={(i % 4) * 0.06}>
            <Link to={`/destinations/${d.slug}`} className="destination-card" data-cursor="hover">
              <img src={d.image} alt={d.alt} loading="lazy" decoding="async" />
              <div className="destination-card__gradient" />
              <div className="destination-card__info">
                <span className="destination-card__title">{d.name}</span>
                <span className="destination-card__subtitle">{d.subtitle}</span>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </div>

      <div style={{ marginTop: 120 }}>
        <ScrollReveal className="section-head">
          <SectionBadge>Popular Tours</SectionBadge>
          <h2 className="section-title">Kerala Tours Our Travelers Love Most</h2>
        </ScrollReveal>
        <div className="card-grid card-grid--4">
          {tours.map((t, i) => (
            <ScrollReveal key={t.slug} delay={(i % 4) * 0.06}>
              <Link to={`/destinations/tours/${t.slug}`} className="tour-card" data-cursor="hover">
                <div className="tour-card__media">
                  <img src={t.image} alt={`${t.title} — ${t.subtitle}`} loading="lazy" decoding="async" />
                  <span className="tour-card__category">{t.category}</span>
                </div>
                <div className="tour-card__body">
                  <h3 className="tour-card__title">{t.title}</h3>
                  <p className="tour-card__subtitle">{t.subtitle}</p>
                  <div className="tour-card__footer">
                    <span className="tour-card__price">From <strong className="tnum">{t.price}</strong></span>
                    <span className="tour-card__nights">{t.nights}</span>
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </main>
  )
}

/* ---------------- Destination detail ---------------- */
export function DestinationDetailPage() {
  const { slug } = useParams()
  const dest = destinations.find((d) => d.slug === slug)
  if (!dest) return <NotFound label="Destination" />

  const relatedTours = tours.filter((t) => t.destinationSlug === dest.slug)
  const relatedEvents = events.filter((e) => e.location.includes(dest.name))

  return (
    <main className="container page">
      <SeoHead />
      <div style={{ marginBottom: 24 }}><Breadcrumbs items={[{ label: 'Destinations', to: '/destinations' }, { label: dest.name }]} /></div>
      <ScrollReveal className="detail-hero">
        <img src={dest.image} alt={dest.alt} decoding="async" fetchPriority="high" />
        <div className="detail-hero__content">
          <span className="badge badge--light"><MapPin size={14} /> {dest.region}</span>
          <h1>{dest.name}</h1>
          <p style={{ fontSize: 18, opacity: 0.9 }}>{dest.subtitle}</p>
        </div>
      </ScrollReveal>

      <div className="detail-body">
        <div className="prose">
          <ScrollReveal><h2>Discover {dest.name}</h2></ScrollReveal>
          <ScrollReveal delay={0.06}><p>{dest.description}</p></ScrollReveal>
          <ScrollReveal delay={0.1}>
            <h2>What makes it special</h2>
            <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dest.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </ScrollReveal>
          <ScrollReveal delay={0.14}>
            <Link to="/contact" className="pill-btn" data-cursor="hover">Plan your trip <ArrowRight /></Link>
          </ScrollReveal>
        </div>

        <ScrollReveal className="detail-aside" delay={0.1}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>Starting from</span>
          <div className="detail-aside__price tnum">{dest.startingPrice}</div>
          <div className="detail-aside__row"><span>Flexible cancellation</span><span>Up to 48h before</span></div>
          <div className="detail-aside__row"><span>Hosts</span><span>ID-checked & reviewed</span></div>
          <div className="detail-aside__row"><span>Pricing</span><span>Full price upfront</span></div>
          <Link to="/contact" className="pill-btn" style={{ width: '100%' }} data-cursor="hover">Book Your Escape <ArrowRight /></Link>
        </ScrollReveal>
      </div>

      {(relatedTours.length > 0 || relatedEvents.length > 0) && (
        <div style={{ marginTop: 120 }}>
          {relatedTours.length > 0 && (
            <>
              <ScrollReveal className="section-head"><SectionBadge>Popular Tours</SectionBadge><h2 className="section-title">Tours in {dest.name}</h2></ScrollReveal>
              <div className="card-grid card-grid--4">
                {relatedTours.map((t, i) => (
                  <ScrollReveal key={t.slug} delay={i * 0.06}>
                    <Link to={`/destinations/tours/${t.slug}`} className="tour-card" data-cursor="hover">
                      <div className="tour-card__media">
                        <img src={t.image} alt={`${t.title} — ${t.subtitle}`} loading="lazy" decoding="async" />
                        <span className="tour-card__category">{t.category}</span>
                      </div>
                      <div className="tour-card__body">
                        <h3 className="tour-card__title">{t.title}</h3>
                        <p className="tour-card__subtitle">{t.subtitle}</p>
                        <div className="tour-card__footer">
                          <span className="tour-card__price">From <strong className="tnum">{t.price}</strong></span>
                          <span className="tour-card__nights">{t.nights}</span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </div>
            </>
          )}
          {relatedEvents.length > 0 && (
            <div style={{ marginTop: 96 }}>
              <ScrollReveal className="section-head"><SectionBadge>Upcoming Events</SectionBadge><h2 className="section-title">Events in {dest.name}</h2></ScrollReveal>
              <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                {relatedEvents.map((e) => (
                  <Link key={e.slug} to={`/events/${e.slug}`} className="tour-card" data-cursor="hover">
                    <div className="tour-card__media"><img src={e.thumb} alt={`${e.title} — ${e.location}, Kerala`} loading="lazy" decoding="async" /></div>
                    <div className="tour-card__body">
                      <h3 className="tour-card__title">{e.title}</h3>
                      <p className="tour-card__subtitle">{e.date} · {e.location}</p>
                      <div className="tour-card__footer"><span className="tour-card__price">From <strong className="tnum">{e.price}</strong></span></div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  )
}

/* ---------------- Tour detail ---------------- */
export function TourDetailPage() {
  const { slug } = useParams()
  const tour = tours.find((t) => t.slug === slug)
  if (!tour) return <NotFound label="Tour" />

  return (
    <main className="container page">
      <SeoHead />
      <div style={{ marginBottom: 24 }}>
        <Breadcrumbs items={[
          { label: 'Destinations', to: '/destinations' },
          { label: 'Tours', to: '/destinations' },
          { label: tour.title },
        ]} />
      </div>
      <ScrollReveal className="detail-hero">
        <img src={tour.image} alt={`${tour.title} — ${tour.subtitle}`} decoding="async" fetchPriority="high" />
        <div className="detail-hero__content">
          <span className="badge badge--light">{tour.category}</span>
          <h1>{tour.title}</h1>
          <p style={{ fontSize: 18, opacity: 0.9 }}>{tour.subtitle}</p>
        </div>
      </ScrollReveal>

      <div className="detail-body">
        <div className="prose">
          <ScrollReveal><h2>About this escape</h2></ScrollReveal>
          <ScrollReveal delay={0.06}><p>{tour.description}</p></ScrollReveal>
          <ScrollReveal delay={0.1}><p>Every Kerala Trip Buddy tour includes transparent INR pricing for your whole party, verified local hosts and the freedom to change or cancel up to 48 hours before check-in.</p></ScrollReveal>
          <ScrollReveal delay={0.14}>
            <Link to="/destinations" className="pill-btn pill-btn--outline"><ArrowLeft /> Explore all tours</Link>
          </ScrollReveal>
        </div>

        <ScrollReveal className="detail-aside" delay={0.1}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>From</span>
          <div className="detail-aside__price tnum">{tour.price}</div>
          <div className="detail-aside__row"><span>Duration</span><span>{tour.nights}</span></div>
          <div className="detail-aside__row"><span>Category</span><span>{tour.category}</span></div>
          <div className="detail-aside__row"><span>Cancellation</span><span>Free up to 48h before</span></div>
          <Link to="/contact" className="pill-btn" style={{ width: '100%' }} data-cursor="hover">Reserve securely <ArrowRight /></Link>
        </ScrollReveal>
      </div>
    </main>
  )
}

/* ---------------- Events index & detail ---------------- */
export function EventsPage() {
  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Events' }]} />
        <SectionBadge>Upcoming Events</SectionBadge>
        <h1>Unforgettable Moments With Unique Events</h1>
        <p className="body-text">Seasonal festivals, cultural celebrations and gatherings hosted by locals you can trust.</p>
      </ScrollReveal>

      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {events.map((e, i) => (
          <ScrollReveal key={e.slug} delay={(i % 3) * 0.07}>
            <Link to={`/events/${e.slug}`} className="tour-card" data-cursor="hover">
              <div className="tour-card__media">
                <img src={e.thumb} alt={`${e.title} — ${e.location}, Kerala`} loading="lazy" decoding="async" />
                {e.recommended && <span className="event-badge" style={{ position: 'absolute', top: 16, right: 16 }}>★ Recommended</span>}
              </div>
              <div className="tour-card__body">
                <span className="eyebrow" style={{ color: 'var(--accent)', fontSize: 11 }}>{e.category}</span>
                <h3 className="tour-card__title">{e.title}</h3>
                <p className="tour-card__subtitle">{e.date} · {e.location}</p>
                <p className="body-text" style={{ fontSize: 14 }}>{e.description}</p>
                <div className="tour-card__footer">
                  <span className="tour-card__price">From <strong className="tnum">{e.price}</strong> per person</span>
                </div>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </main>
  )
}

export function EventDetailPage() {
  const { slug } = useParams()
  const event = events.find((e) => e.slug === slug)
  if (!event) return <NotFound label="Event" />

  return (
    <main className="container page">
      <SeoHead />
      <div style={{ marginBottom: 24 }}><Breadcrumbs items={[{ label: 'Events', to: '/events' }, { label: event.title }]} /></div>
      <ScrollReveal className="detail-hero">
        <img src={event.bg} alt={`${event.title} — ${event.location}, Kerala`} decoding="async" fetchPriority="high" />
        <div className="detail-hero__content">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {event.recommended && <span className="event-badge">★ Recommended</span>}
            <span className="badge badge--light">{event.category}</span>
          </div>
          <h1>{event.title}</h1>
          <p style={{ fontSize: 18, opacity: 0.9 }}>{event.date} · {event.location}</p>
        </div>
      </ScrollReveal>

      <div className="detail-body">
        <div className="prose">
          <ScrollReveal><h2>About this event</h2></ScrollReveal>
          <ScrollReveal delay={0.06}><p>{event.description}</p></ScrollReveal>
          <ScrollReveal delay={0.1}><p>Your stay is arranged with a verified local host, with full pricing shown upfront and flexible changes up to 48 hours before check-in.</p></ScrollReveal>
          <ScrollReveal delay={0.14}> <Link to="/events" className="pill-btn pill-btn--outline"><ArrowLeft /> All upcoming events</Link></ScrollReveal>
        </div>

        <ScrollReveal className="detail-aside" delay={0.1}>
          <img src={event.thumb} alt={`${event.title} — ${event.location}, Kerala`} loading="lazy" decoding="async" style={{ width: '100%', borderRadius: 18, objectFit: 'cover', height: 180 }} />
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>Per person</span>
          <div className="detail-aside__price tnum">{event.price}</div>
          <div className="detail-aside__row"><span><Calendar size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Date</span><span>{event.date}</span></div>
          <div className="detail-aside__row"><span><MapPin size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Location</span><span>{event.location}</span></div>
          <Link to="/contact" className="pill-btn" style={{ width: '100%' }} data-cursor="hover">View event & book <ArrowRight /></Link>
        </ScrollReveal>
      </div>
    </main>
  )
}

/* ---------------- About ---------------- */
export function AboutPage() {
  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'About' }]} />
        <SectionBadge>{whoWeAre.pill}</SectionBadge>
        <h1>{whoWeAre.title}</h1>
        {whoWeAre.paragraphs.map((p) => <p className="body-text" key={p.slice(0, 25)}>{p}</p>)}
      </ScrollReveal>

      <div className="stats-row" style={{ marginTop: 0, marginBottom: 80 }}>
        {whoWeAre.stats.map((s) => (
          <div key={s.label}>
            <div className="stat-value tnum">{s.value}{s.suffix}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <ScrollReveal className="section-head"><SectionBadge>Why Kerala Trip Buddy</SectionBadge><h2 className="section-title">Stay well, wander freely.</h2></ScrollReveal>
      <div className="feature-grid">
        {whyKerala.map((item, i) => (
          <ScrollReveal key={item.number} delay={i * 0.06}>
            <div className="feature-card">
              <span className="feature-number tnum">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      <div style={{ marginTop: 100 }}>
        <ScrollReveal className="section-head"><SectionBadge>How it works</SectionBadge><h2 className="section-title">{howToBook.title}</h2></ScrollReveal>
        <div className="steps-list">
          {howToBook.steps.map((step, i) => (
            <ScrollReveal key={step.number} className="step-row" delay={i * 0.06}>
              <span className="step-num tnum">{step.number}</span>
              <div><h3>{step.title}</h3><p className="body-text">{step.body}</p></div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 100 }}>
        <ScrollReveal className="section-head"><SectionBadge>Partners</SectionBadge><h2 className="section-title">Trusted by Kerala’s best local partners</h2></ScrollReveal>
        <div className="partners-grid">
          {partners.map((name) => (
            <div className="partner-cell" key={name}><span>{name}</span></div>
          ))}
        </div>
      </div>
    </main>
  )
}

/* ---------------- Journal ---------------- */
export function JournalPage() {
  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Journal' }]} />
        <SectionBadge>Journal</SectionBadge>
        <h1>Stories and Tips From the Road</h1>
        <p className="body-text">Field notes, slow travel guides and practical booking advice from the places we love.</p>
      </ScrollReveal>

      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }} data-journal-grid>
        {journal.map((a, i) => (
          <ScrollReveal key={a.slug} delay={i * 0.07}>
            <Link to={`/journal/${a.slug}`} className="journal-card" data-cursor="hover">
              <div className="journal-card__media">
                <img src={a.image} alt={`${a.title} — Kerala Trip Buddy travel journal`} loading="lazy" decoding="async" />
                <span className="journal-card__category">{a.category}</span>
              </div>
              <div className="journal-card__meta tnum">{a.date} · {a.readTime}</div>
              <h3 className="journal-card__title">{a.title}</h3>
              <p className="journal-card__excerpt">{a.excerpt}</p>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </main>
  )
}

export function JournalDetailPage() {
  const { slug } = useParams()
  const article = journal.find((a) => a.slug === slug)
  if (!article) return <NotFound label="Story" />

  return (
    <main className="container page">
      <SeoHead />
      <div style={{ marginBottom: 24 }}><Breadcrumbs items={[{ label: 'Journal', to: '/journal' }, { label: article.title }]} /></div>
      <ScrollReveal className="page-hero">
        <SectionBadge>{article.category}</SectionBadge>
        <h1>{article.title}</h1>
        <p className="body-text tnum">{article.date} · {article.readTime}</p>
      </ScrollReveal>
      <ScrollReveal className="detail-hero" style={{ height: 'min(55vh, 560px)' }}>
        <img src={article.image} alt={`${article.title} — Kerala Trip Buddy travel journal`} decoding="async" fetchPriority="high" />
      </ScrollReveal>
      <div className="prose" style={{ maxWidth: 820, margin: '0 auto' }}>
        <p style={{ fontSize: 19, color: 'var(--text)' }}>{article.excerpt}</p>
        {article.body.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
        <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/journal" className="pill-btn pill-btn--outline"><ArrowLeft /> Back to Journal</Link>
          <Link to="/contact" className="pill-btn">Plan your trip <ArrowRight /></Link>
        </div>
      </div>
    </main>
  )
}

/* ---------------- Contact / Booking ---------------- */
export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', destination: '', dates: '', guests: '2', message: '' })
  const [sent, setSent] = useState(false)

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSent(false)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Contact' }]} />
        <SectionBadge>Book Now</SectionBadge>
        <h1>Start Planning Your Kerala Escape</h1>
        <p className="body-text">Tell us where you’re dreaming of going in God’s Own Country. A real person will get back to you with verified stays, houseboats, honest INR pricing and local hosts.</p>
      </ScrollReveal>

      <div className="detail-body">
        <ScrollReveal className="inquiry-form" style={{ padding: 0, background: 'none', border: 'none' }}>
          <form className="inquiry-form" onSubmit={onSubmit}>
            <div className="form-field">
              <label htmlFor="c-name">Full name</label>
              <input id="c-name" type="text" required placeholder="Your name" value={form.name} onChange={update('name')} />
            </div>
            <div className="form-field">
              <label htmlFor="c-email">Email address</label>
              <input id="c-email" type="email" required placeholder="you@example.com" value={form.email} onChange={update('email')} />
            </div>
            <div className="form-field">
              <label htmlFor="c-dest">Destination or tour</label>
              <select id="c-dest" value={form.destination} onChange={update('destination')}>
                <option value="">Choose a destination</option>
                {destinations.map((d) => <option key={d.slug} value={d.name}>{d.name} — {d.subtitle}</option>)}
                {tours.map((t) => <option key={t.slug} value={t.title}>{t.title}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <div className="form-field">
                <label htmlFor="c-dates">Preferred dates</label>
                <input id="c-dates" type="text" placeholder="e.g. June 2027" value={form.dates} onChange={update('dates')} />
              </div>
              <div className="form-field">
                <label htmlFor="c-guests">Number of guests</label>
                <input id="c-guests" type="number" min="1" max="30" value={form.guests} onChange={update('guests')} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="c-msg">Tell us about your trip</label>
              <textarea id="c-msg" placeholder="What kind of stay are you looking for?" value={form.message} onChange={update('message')} />
            </div>
            <button type="submit" className="pill-btn" style={{ alignSelf: 'flex-start' }} data-cursor="hover">
              Send inquiry <ArrowRight />
            </button>
            <AnimatePresence>
              {sent && (
                <motion.div
                  className="form-success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  role="status"
                >
                  <Check size={16} style={{ verticalAlign: '-3px', marginRight: 8 }} />
                  Thanks, {form.name || 'traveler'}! Your inquiry is in. A Kerala Trip Buddy specialist will reach out to {form.email} shortly.
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </ScrollReveal>

        <ScrollReveal className="detail-aside" delay={0.1}>
          <h3 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Why book with Kerala Trip Buddy</h3>
          {whyKerala.map((w) => (
            <div key={w.number} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <ShieldCheck size={18} style={{ color: 'var(--accent)', flex: 'none', marginTop: 2 }} />
              <div>
                <strong style={{ fontSize: 14 }}>{w.title}</strong>
                <p className="body-text" style={{ fontSize: 13, marginTop: 4 }}>{w.body}</p>
              </div>
            </div>
          ))}
          <div className="detail-aside__row" style={{ marginTop: 12 }}>
            <span><Star size={14} fill="currentColor" style={{ color: 'var(--accent)', verticalAlign: '-2px' }} /> Guest rating</span>
            <span>Verified & reviewed</span>
          </div>
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <strong style={{ fontSize: 14 }}>Talk to your Kerala Trip Buddy</strong>
            <p className="body-text" style={{ fontSize: 13 }}>
              Email: <a href="mailto:hello@keralatripbuddy.com">hello@keralatripbuddy.com</a>
            </p>
            <p className="body-text" style={{ fontSize: 13 }}>
              Phone: <a href="tel:+914840001234">+91 484 000 1234</a>
            </p>
            <p className="body-text" style={{ fontSize: 13 }}>
              Office: Fort Kochi, Ernakulam, Kerala 682001
            </p>
          </div>
        </ScrollReveal>
      </div>
    </main>
  )
}

/* ---------------- FAQs ---------------- */
export function FaqsPage() {
  const [openSet, setOpenSet] = useState(() => new Set())
  const toggle = (i) => setOpenSet((prev) => {
    const next = new Set(prev)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    return next
  })

  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'FAQs' }]} />
        <SectionBadge>Got Questions?</SectionBadge>
        <h1>Frequently Asked Questions</h1>
        <p className="body-text">Everything you need to know about the best time to visit Kerala, Alleppey houseboats, UPI payments, monsoon travel and flexible bookings.</p>
      </ScrollReveal>

      <div className="faq-grid" style={{ marginTop: 0 }}>
        {faqs.map((item, i) => {
          const isOpen = openSet.has(i)
          return (
            <ScrollReveal key={item.question} delay={(i % 2) * 0.05}>
              <div className={`faq-item${isOpen ? ' is-open' : ''}`}>
                <button type="button" className="faq-trigger" onClick={() => toggle(i)} aria-expanded={isOpen}>
                  <span>{item.question}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <svg viewBox="0 0 14 14" fill="none">
                      <path d="M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      <path className="bar-v" d="M7 1v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="faq-answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.36, ease: EASE }}
                      style={{ overflow: 'hidden' }}
                    >
                      {item.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </ScrollReveal>
          )
        })}
      </div>

      <div className="section-cta">
        <Link to="/contact" className="pill-btn">Still have questions? Contact us <ArrowRight /></Link>
      </div>
    </main>
  )
}

/* ---------------- Legal pages ---------------- */
export function PrivacyPolicyPage() {
  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
        <SectionBadge>Kerala Trip Buddy</SectionBadge>
        <h1>Privacy Policy</h1>
        <p className="body-text">Last updated: December 2026</p>
      </ScrollReveal>
      <div className="legal-prose">
        <p>At Kerala Trip Buddy, we respect your privacy and handle your personal information with care. This policy explains what we collect, why we collect it and how you can manage your choices.</p>
        <h2>Information we collect</h2>
        <p>When you book a stay, submit an inquiry or subscribe to our newsletter, we collect details such as your name, email address, travel preferences and booking history. We also collect basic technical data needed to keep the site secure and working smoothly.</p>
        <h2>How we use it</h2>
        <p>We use your information to confirm bookings, connect you with verified hosts, send trip details, answer support requests and — only with your consent — share travel inspiration and offers. We never sell your personal data.</p>
        <h2>Cookies and preferences</h2>
        <p>You can adjust cookie preferences at any time using the circular privacy settings button in the bottom-left corner of the site. Strictly necessary cookies keep your session and theme preference working; analytics and personalisation cookies are optional.</p>
        <h2>Sharing and retention</h2>
        <p>We share only the details a host or payment provider needs to complete your booking. We keep records for as long as needed to provide support and meet legal obligations, then delete or anonymise them.</p>
        <h2>Your rights</h2>
        <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us through our Contact page or by emailing hello@keralatripbuddy.com.</p>
      </div>
    </main>
  )
}

export function TermsOfServicePage() {
  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Terms of Service' }]} />
        <SectionBadge>Kerala Trip Buddy</SectionBadge>
        <h1>Terms of Service</h1>
        <p className="body-text">Last updated: December 2026</p>
      </ScrollReveal>
      <div className="legal-prose">
        <p>Welcome to Kerala Trip Buddy. By browsing or booking through our website, you agree to the terms set out below.</p>
        <h2>Bookings and flexible changes</h2>
        <p>Each listing shows the full price for your party upfront, including any taxes and fees shown at checkout. You may change or cancel a booking free of charge up to 48 hours before check-in, subject to the specific policy shown on your confirmation.</p>
        <h2>Verified hosts</h2>
        <p>All Kerala hosts, houseboat crews and local partners are ID-checked and reviewed by real guests. Kerala Trip Buddy acts as the platform connecting travelers and verified hosts, and we work to ensure listings are accurate and welcoming.</p>
        <h2>Payments</h2>
        <p>All prices are shown in Indian Rupees (₹). We accept UPI, major credit and debit cards, and net banking. You can pay in full or reserve with a deposit and settle the balance before departure.</p>
        <h2>Traveler responsibilities</h2>
        <p>Travelers are expected to respect host properties, local rules and check-in arrangements. Damage or misuse may be charged according to the host’s published policy.</p>
        <h2>Support and disputes</h2>
        <p>Our support team is available from your first booking to checkout. If something goes wrong, contact us through the {footerContent.company.find((c) => c.label === 'Contact')?.label || 'Contact'} page and we’ll help resolve it promptly.</p>
      </div>
    </main>
  )
}
