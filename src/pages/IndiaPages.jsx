import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react'
import { allTestimonials, testimonialAvatars, tours } from '../data/siteData'
import {
  indiaDestinations,
  indiaPackages,
  indiaRegions,
  packageCategories,
  seasonalDeals,
} from '../data/indiaData'
import SeoHead from '../components/SeoHead'
import ScrollReveal, { EASE, SectionBadge } from '../components/ScrollReveal'

const ALL_REGIONS = ['Kerala', ...indiaRegions]
const ALL_CATEGORIES = Array.from(
  new Set([...tours.map((t) => t.category), ...packageCategories])
)

const allPackages = [
  ...tours.map((t) => ({
    ...t,
    region: 'Kerala',
    alt: `${t.title} — ${t.subtitle}`,
    detailPath: `/destinations/tours/${t.slug}`,
    isKerala: true,
  })),
  ...indiaPackages.map((p) => ({
    ...p,
    alt: `${p.title} — ${p.subtitle}`,
    detailPath: `/packages/${p.slug}`,
    isKerala: false,
  })),
]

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

function NotFound({ label, backTo = '/packages', backLabel = 'All packages' }) {
  return (
    <>
      <SeoHead notFound />
      <div className="container page">
        <div className="page-hero">
          <SectionBadge>Kerala Trip Buddy</SectionBadge>
          <h1>{label} not found</h1>
          <p className="body-text">The page you’re looking for may have moved. Let’s get you back to the good part.</p>
          <Link to={backTo} className="pill-btn"><ArrowLeft /> {backLabel}</Link>
        </div>
      </div>
    </>
  )
}

function FilterPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      className={`filter-pill${active ? ' is-active' : ''}`}
      onClick={onClick}
      aria-pressed={active}
      data-cursor="hover"
    >
      {children}
    </button>
  )
}

function PackageCard({ item, delay = 0 }) {
  return (
    <ScrollReveal delay={delay}>
      <Link to={item.detailPath} className="tour-card" data-cursor="hover">
        <div className="tour-card__media">
          <img src={item.image} alt={item.alt || item.title} loading="lazy" decoding="async" />
          <span className="tour-card__category">{item.category}</span>
        </div>
        <div className="tour-card__body">
          <span className="card-region">{item.region}</span>
          <h3 className="tour-card__title">{item.title}</h3>
          <p className="tour-card__subtitle">{item.subtitle}</p>
          <div className="tour-card__footer">
            <span className="tour-card__price">From <strong className="tnum">{item.price}</strong></span>
            <span className="tour-card__nights">{item.nights}</span>
          </div>
        </div>
      </Link>
    </ScrollReveal>
  )
}

function DealCard({ deal, delay = 0 }) {
  return (
    <ScrollReveal delay={delay}>
      <Link to={deal.link} className="tour-card deal-card" data-cursor="hover">
        <div className="tour-card__media">
          <img src={deal.image} alt={deal.alt || deal.title} loading="lazy" decoding="async" />
          <span className="deal-card__badge">{deal.tag}</span>
          <span className="deal-card__saving">{deal.saving}</span>
        </div>
        <div className="tour-card__body">
          <span className="card-region"><MapPin size={13} /> {deal.region}</span>
          <h3 className="tour-card__title">{deal.title}</h3>
          <p className="tour-card__subtitle">{deal.description}</p>
          <ul className="deal-card__list">
            {deal.highlights.map((h) => <li key={h}><Check size={14} /> {h}</li>)}
          </ul>
          <div className="tour-card__footer">
            <span className="tour-card__price">
              <span className="deal-card__original tnum">{deal.originalPrice}</span>
              {' '}<strong className="tnum">{deal.price}</strong>
            </span>
            <span className="deal-card__cta">View offer <ArrowRight size={15} /></span>
          </div>
          <span className="deal-card__validity"><Calendar size={13} /> {deal.validity}</span>
        </div>
      </Link>
    </ScrollReveal>
  )
}

/* ---------------- Unified packages catalog ---------------- */
export function PackagesPage() {
  const [region, setRegion] = useState('All Regions')
  const [category, setCategory] = useState('All Categories')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return allPackages.filter((p) => {
      const regionMatch = region === 'All Regions' || p.region === region
      const categoryMatch = category === 'All Categories' || p.category === category
      const searchMatch = !term || [p.title, p.subtitle, p.description, p.region, p.category, p.nights]
        .join(' ')
        .toLowerCase()
        .includes(term)
      return regionMatch && categoryMatch && searchMatch
    })
  }, [region, category, query])

  const hasFilters = region !== 'All Regions' || category !== 'All Categories' || query.trim() !== ''
  const reset = () => { setRegion('All Regions'); setCategory('All Categories'); setQuery('') }

  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Packages' }]} />
        <SectionBadge>All India & Kerala Packages</SectionBadge>
        <h1>Curated Journeys Across Kerala & India</h1>
        <p className="body-text">Browse every verified Kerala escape alongside our handpicked pan-India journeys. Filter by region or travel style, search by keyword and book with transparent INR pricing.</p>
      </ScrollReveal>

      <ScrollReveal className="filter-panel">
        <div className="filter-group">
          <span className="filter-label">Region</span>
          <div className="filter-pills" role="group" aria-label="Filter packages by region">
            {['All Regions', ...ALL_REGIONS].map((r) => (
              <FilterPill key={r} active={region === r} onClick={() => setRegion(r)}>{r}</FilterPill>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Category</span>
          <div className="filter-pills" role="group" aria-label="Filter packages by category">
            {['All Categories', ...ALL_CATEGORIES].map((c) => (
              <FilterPill key={c} active={category === c} onClick={() => setCategory(c)}>{c}</FilterPill>
            ))}
          </div>
        </div>

        <div className="filter-search-row">
          <label className="search-field">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destinations, forts, beaches, yoga..."
              aria-label="Search packages"
            />
          </label>
          <span className="results-count tnum">{filtered.length} {filtered.length === 1 ? 'package' : 'packages'}</span>
          {hasFilters && (
            <button type="button" className="filter-reset" onClick={reset} data-cursor="hover">Clear filters</button>
          )}
        </div>
      </ScrollReveal>

      {filtered.length > 0 ? (
        <div className="card-grid card-grid--4">
          {filtered.map((p, i) => <PackageCard key={p.slug} item={p} delay={(i % 4) * 0.05} />)}
        </div>
      ) : (
        <div className="empty-state">
          <Compass size={32} style={{ color: 'var(--accent)' }} />
          <h2>No packages match those filters</h2>
          <p className="body-text">Try a different region, category or keyword — or let us design something just for you.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="pill-btn pill-btn--outline" onClick={reset}>Show all packages</button>
            <Link to="/custom-trip" className="pill-btn">Plan a custom trip <ArrowRight /></Link>
          </div>
        </div>
      )}

      <div className="section-cta">
        <Link to="/custom-trip" className="pill-btn" data-cursor="hover">Can’t find your perfect route? Build a custom trip <ArrowRight /></Link>
      </div>
    </main>
  )
}

/* ---------------- Package detail ---------------- */
export function PackageDetailPage() {
  const { slug } = useParams()
  const pkg = allPackages.find((p) => p.slug === slug)
  if (!pkg) return <NotFound label="Package" />

  const related = indiaPackages
    .filter((p) => p.slug !== pkg.slug && (p.region === pkg.region || p.destinationSlug === pkg.destinationSlug))
    .slice(0, 3)
  const itinerary = pkg.itinerary || []
  const highlights = pkg.highlights || []
  const inclusions = pkg.inclusions || []

  return (
    <main className="container page">
      <SeoHead />
      <div style={{ marginBottom: 24 }}>
        <Breadcrumbs items={[
          { label: 'Packages', to: '/packages' },
          { label: pkg.title },
        ]} />
      </div>

      <ScrollReveal className="detail-hero">
        <img src={pkg.heroImage || pkg.image} alt={pkg.alt || pkg.title} decoding="async" fetchPriority="high" />
        <div className="detail-hero__content">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge--light">{pkg.category}</span>
            <span className="badge badge--light"><MapPin size={14} /> {pkg.region}</span>
          </div>
          <h1>{pkg.title}</h1>
          <p style={{ fontSize: 18, opacity: 0.9 }}>{pkg.subtitle}</p>
        </div>
      </ScrollReveal>

      <div className="detail-body">
        <div className="prose">
          <ScrollReveal><h2>About this journey</h2></ScrollReveal>
          <ScrollReveal delay={0.05}><p>{pkg.description}</p></ScrollReveal>

          {highlights.length > 0 && (
            <ScrollReveal delay={0.08}>
              <h2>Package highlights</h2>
              <ul className="prose-list">
                {highlights.map((h) => <li key={h}><Sparkles size={16} /> <span>{h}</span></li>)}
              </ul>
            </ScrollReveal>
          )}

          {itinerary.length > 0 && (
            <ScrollReveal delay={0.1}>
              <h2>Day-by-day itinerary</h2>
              <div className="itinerary-timeline">
                {itinerary.map((step) => (
                  <div className="itinerary-step" key={step.day}>
                    <span className="itinerary-day tnum">{step.day}</span>
                    <div>
                      <h3 className="itinerary-title">{step.title}</h3>
                      <p className="itinerary-detail">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}

          {inclusions.length > 0 && (
            <ScrollReveal delay={0.12}>
              <h2>What’s included</h2>
              <div className="inclusion-grid">
                {inclusions.map((item) => (
                  <div className="inclusion-item" key={item}>
                    <Check size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal delay={0.14}>
            <Link to="/packages" className="pill-btn pill-btn--outline"><ArrowLeft /> All India & Kerala packages</Link>
          </ScrollReveal>
        </div>

        <ScrollReveal className="detail-aside" delay={0.1}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>Starting from</span>
          <div className="detail-aside__price tnum">{pkg.price}</div>
          <div className="detail-aside__row"><span><Clock size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Duration</span><span>{pkg.nights}</span></div>
          <div className="detail-aside__row"><span><MapPin size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Region</span><span>{pkg.region}</span></div>
          <div className="detail-aside__row"><span>Category</span><span>{pkg.category}</span></div>
          {pkg.bestSeason && (
            <div className="detail-aside__row"><span><Calendar size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Best season</span><span>{pkg.bestSeason}</span></div>
          )}
          <div className="detail-aside__row"><span><ShieldCheck size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Cancellation</span><span>Free up to 48h before</span></div>
          <Link to={`/custom-trip?package=${pkg.slug}`} className="pill-btn" style={{ width: '100%' }} data-cursor="hover">
            Book this journey <ArrowRight />
          </Link>
          <p className="body-text" style={{ fontSize: 13, textAlign: 'center' }}>Honest INR pricing · Verified local hosts · 24/7 Buddy Support</p>
        </ScrollReveal>
      </div>

      {related.length > 0 && (
        <div style={{ marginTop: 120 }}>
          <ScrollReveal className="section-head">
            <SectionBadge>Keep exploring</SectionBadge>
            <h2 className="section-title">More Journeys in {pkg.region}</h2>
          </ScrollReveal>
          <div className="card-grid card-grid--4">
            {related.map((p, i) => <PackageCard key={p.slug} item={{ ...p, detailPath: `/packages/${p.slug}`, alt: p.alt || p.title }} delay={i * 0.06} />)}
          </div>
        </div>
      )}
    </main>
  )
}

/* ---------------- India destinations hub ---------------- */
export function IndiaDestinationsPage() {
  const [region, setRegion] = useState('All Regions')
  const visible = region === 'All Regions'
    ? indiaDestinations
    : indiaDestinations.filter((d) => d.regionGroup === region)
  const featured = indiaPackages.filter((p) => ['royal-rajasthan-palace-trail', 'ladakh-high-passes-pangong', 'andaman-turquoise-island-escape', 'darjeeling-sikkim-kanchenjunga'].includes(p.slug))

  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Explore India' }]} />
        <SectionBadge>Beyond Kerala</SectionBadge>
        <h1>Explore India, One Story at a Time</h1>
        <p className="body-text">Desert forts and alpine passes, palm shores and sacred ghats. Discover iconic Indian destinations with the same verified hosts, honest INR pricing and 24/7 Buddy Support you know from Kerala.</p>
      </ScrollReveal>

      <ScrollReveal className="filter-panel filter-panel--compact">
        <div className="filter-group">
          <span className="filter-label">Region</span>
          <div className="filter-pills" role="group" aria-label="Filter India destinations by region">
            {['All Regions', ...indiaRegions].map((r) => (
              <FilterPill key={r} active={region === r} onClick={() => setRegion(r)}>{r}</FilterPill>
            ))}
          </div>
        </div>
        <span className="results-count tnum">{visible.length} {visible.length === 1 ? 'destination' : 'destinations'}</span>
      </ScrollReveal>

      <div className="card-grid card-grid--4">
        {visible.map((d, i) => (
          <ScrollReveal key={d.slug} delay={(i % 4) * 0.06}>
            <Link to={`/india/${d.slug}`} className="destination-card" data-cursor="hover">
              <img src={d.image} alt={d.alt} loading="lazy" decoding="async" />
              <div className="destination-card__gradient" />
              <div className="destination-card__info">
                <span className="destination-card__eyebrow">{d.regionGroup}</span>
                <span className="destination-card__title">{d.name}</span>
                <span className="destination-card__subtitle">{d.subtitle}</span>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </div>

      <div style={{ marginTop: 120 }}>
        <ScrollReveal className="section-head section-head--split">
          <div>
            <SectionBadge>Featured India Packages</SectionBadge>
            <h2 className="section-title" style={{ marginTop: 20 }}>Signature Pan-India Journeys</h2>
          </div>
          <Link to="/packages" className="pill-btn pill-btn--outline">View all packages <ArrowRight /></Link>
        </ScrollReveal>
        <div className="card-grid card-grid--4">
          {featured.map((p, i) => <PackageCard key={p.slug} item={{ ...p, detailPath: `/packages/${p.slug}`, alt: p.alt || p.title }} delay={(i % 4) * 0.06} />)}
        </div>
      </div>

      <div className="section-cta">
        <Link to="/custom-trip" className="pill-btn" data-cursor="hover">Plan a custom India trip <ArrowRight /></Link>
      </div>
    </main>
  )
}

/* ---------------- India destination detail ---------------- */
export function IndiaDestinationDetailPage() {
  const { slug } = useParams()
  const dest = indiaDestinations.find((d) => d.slug === slug)
  if (!dest) return <NotFound label="Destination" backTo="/india" backLabel="Explore India" />

  let matching = indiaPackages.filter((p) => p.destinationSlug === dest.slug)
  if (matching.length === 0) {
    matching = indiaPackages.filter((p) => p.region === dest.regionGroup)
  }
  const otherDestinations = indiaDestinations
    .filter((d) => d.slug !== dest.slug && d.regionGroup === dest.regionGroup)
    .slice(0, 3)

  return (
    <main className="container page">
      <SeoHead />
      <div style={{ marginBottom: 24 }}>
        <Breadcrumbs items={[
          { label: 'Explore India', to: '/india' },
          { label: dest.name },
        ]} />
      </div>

      <ScrollReveal className="detail-hero">
        <img src={dest.heroImage || dest.image} alt={dest.alt} decoding="async" fetchPriority="high" />
        <div className="detail-hero__content">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge--light"><MapPin size={14} /> {dest.region}</span>
            <span className="badge badge--light">{dest.regionGroup}</span>
          </div>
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
            <ul className="prose-list">
              {dest.highlights.map((h) => <li key={h}><Sparkles size={16} /> <span>{h}</span></li>)}
            </ul>
          </ScrollReveal>
          <ScrollReveal delay={0.14}>
            <Link to="/india" className="pill-btn pill-btn--outline"><ArrowLeft /> All India destinations</Link>
          </ScrollReveal>
        </div>

        <ScrollReveal className="detail-aside" delay={0.1}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>Starting from</span>
          <div className="detail-aside__price tnum">{dest.startingPrice}</div>
          <div className="detail-aside__row"><span><Calendar size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Best season</span><span>{dest.bestSeason}</span></div>
          <div className="detail-aside__row"><span>Region</span><span>{dest.regionGroup}</span></div>
          <div className="detail-aside__row"><span><ShieldCheck size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Hosts</span><span>ID-checked & reviewed</span></div>
          <Link to={`/custom-trip?destination=${dest.slug}`} className="pill-btn" style={{ width: '100%' }} data-cursor="hover">
            Plan your {dest.name} trip <ArrowRight />
          </Link>
        </ScrollReveal>
      </div>

      <div style={{ marginTop: 120 }}>
        <ScrollReveal className="section-head">
          <SectionBadge>Curated Packages</SectionBadge>
          <h2 className="section-title">Packages Featuring {dest.name}</h2>
        </ScrollReveal>
        <div className="card-grid card-grid--4">
          {matching.map((p, i) => <PackageCard key={p.slug} item={{ ...p, detailPath: `/packages/${p.slug}`, alt: p.alt || p.title }} delay={i * 0.06} />)}
        </div>
      </div>

      {otherDestinations.length > 0 && (
        <div style={{ marginTop: 120 }}>
          <ScrollReveal className="section-head">
            <SectionBadge>Combine & explore</SectionBadge>
            <h2 className="section-title">More in {dest.regionGroup}</h2>
          </ScrollReveal>
          <div className="card-grid card-grid--4">
            {otherDestinations.map((d, i) => (
              <ScrollReveal key={d.slug} delay={i * 0.06}>
                <Link to={`/india/${d.slug}`} className="destination-card" data-cursor="hover">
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
        </div>
      )}
    </main>
  )
}

/* ---------------- Custom India trip planner ---------------- */
const DURATIONS = ['3–4 days', '5–6 days', '7–9 days', '10–14 days', '15+ days']
const BUDGETS = ['Under ₹50k', '₹50k – ₹1L', '₹1L – ₹2L', '₹2L+']
const STYLES = ['HERITAGE', 'HIMALAYAS', 'BEACH', 'SPIRITUAL', 'NATURE', 'ADVENTURE', 'WELLNESS', 'SLOW TRAVEL']
const GROUPS = ['Couple / Honeymoon', 'Family with kids', 'Friends group', 'Solo traveler', 'Corporate / Large group']

export function CustomTripPage() {
  const [searchParams] = useSearchParams()
  const destParam = searchParams.get('destination')
  const pkgParam = searchParams.get('package')
  const prefill = useMemo(() => {
    const dest = indiaDestinations.find((d) => d.slug === destParam)
    if (dest) return { region: dest.regionGroup, note: `I'd love to explore ${dest.name} (${dest.subtitle}).` }
    const pkg = indiaPackages.find((p) => p.slug === pkgParam)
    if (pkg) return { region: pkg.region, note: `I'm interested in the ${pkg.title} (${pkg.nights}, from ${pkg.price}).` }
    return { region: null, note: '' }
  }, [destParam, pkgParam])

  const [form, setForm] = useState({
    regions: prefill.region ? [prefill.region] : [],
    duration: '7–9 days',
    styles: [],
    budget: '₹50k – ₹1L',
    group: 'Couple / Honeymoon',
    name: '',
    email: '',
    dates: '',
    guests: '2',
    notes: prefill.note,
  })
  const [sent, setSent] = useState(false)

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSent(false)
  }
  const toggleField = (key, value) => {
    setForm((f) => {
      const current = f[key]
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
      return { ...f, [key]: next }
    })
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
        <Breadcrumbs items={[{ label: 'Custom Trip' }]} />
        <SectionBadge>Custom Trip Planner</SectionBadge>
        <h1>Design Your Own India & Kerala Journey</h1>
        <p className="body-text">Pick the regions, pace and budget that feel right, then tell us who’s travelling. A real Kerala Trip Buddy specialist will shape a verified itinerary with honest INR pricing.</p>
      </ScrollReveal>

      <form className="detail-body planner-layout" onSubmit={onSubmit}>
        <div className="planner-form">
          <ScrollReveal className="planner-block">
            <span className="planner-step tnum">01</span>
            <div>
              <h2>Where would you like to go?</h2>
              <p className="body-text">Choose one or more regions — mix Kerala backwaters with Rajasthan forts or Himalayan passes.</p>
              <div className="chip-row" role="group" aria-label="Select regions">
                {ALL_REGIONS.map((r) => (
                  <FilterPill key={r} active={form.regions.includes(r)} onClick={() => toggleField('regions', r)}>{r}</FilterPill>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="planner-block" delay={0.05}>
            <span className="planner-step tnum">02</span>
            <div>
              <h2>How long is your trip?</h2>
              <p className="body-text">We’ll pace transfers and rest days around your preferred duration.</p>
              <div className="chip-row" role="group" aria-label="Select trip duration">
                {DURATIONS.map((d) => (
                  <FilterPill key={d} active={form.duration === d} onClick={() => { setForm((f) => ({ ...f, duration: d })); setSent(false) }}>{d}</FilterPill>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="planner-block" delay={0.08}>
            <span className="planner-step tnum">03</span>
            <div>
              <h2>What kind of travel do you love?</h2>
              <p className="body-text">Select as many styles as you like — heritage walks, mountain drives, beach mornings or slow wellness days.</p>
              <div className="chip-row" role="group" aria-label="Select travel styles">
                {STYLES.map((s) => (
                  <FilterPill key={s} active={form.styles.includes(s)} onClick={() => toggleField('styles', s)}>{s}</FilterPill>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="planner-block" delay={0.1}>
            <span className="planner-step tnum">04</span>
            <div>
              <h2>Budget & travel party</h2>
              <p className="body-text">Indicative per-person budget in INR, excluding international flights.</p>
              <div className="chip-row" role="group" aria-label="Select budget tier">
                {BUDGETS.map((b) => (
                  <FilterPill key={b} active={form.budget === b} onClick={() => { setForm((f) => ({ ...f, budget: b })); setSent(false) }}>{b}</FilterPill>
                ))}
              </div>
              <div className="planner-field-row" style={{ marginTop: 20 }}>
                <div className="form-field">
                  <label htmlFor="cp-group">Who’s travelling?</label>
                  <select id="cp-group" value={form.group} onChange={update('group')}>
                    {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="cp-guests">Number of travellers</label>
                  <input id="cp-guests" type="number" min="1" max="40" value={form.guests} onChange={update('guests')} />
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="planner-block" delay={0.12}>
            <span className="planner-step tnum">05</span>
            <div>
              <h2>Your details</h2>
              <p className="body-text">We’ll send your custom itinerary and full INR quote by email.</p>
              <div className="planner-field-row">
                <div className="form-field">
                  <label htmlFor="cp-name">Full name</label>
                  <input id="cp-name" type="text" required placeholder="Your name" value={form.name} onChange={update('name')} />
                </div>
                <div className="form-field">
                  <label htmlFor="cp-email">Email address</label>
                  <input id="cp-email" type="email" required placeholder="you@example.com" value={form.email} onChange={update('email')} />
                </div>
              </div>
              <div className="form-field" style={{ marginTop: 18 }}>
                <label htmlFor="cp-dates">Preferred travel month or dates</label>
                <input id="cp-dates" type="text" placeholder="e.g. February 2027" value={form.dates} onChange={update('dates')} />
              </div>
              <div className="form-field" style={{ marginTop: 18 }}>
                <label htmlFor="cp-notes">Anything else we should know?</label>
                <textarea id="cp-notes" placeholder="Must-see places, dietary preferences, Accessibility needs, celebration plans..." value={form.notes} onChange={update('notes')} />
              </div>
              <button type="submit" className="pill-btn" style={{ marginTop: 22 }} data-cursor="hover">
                Send my trip plan <ArrowRight />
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
                    style={{ marginTop: 20 }}
                  >
                    <Check size={16} style={{ verticalAlign: '-3px', marginRight: 8 }} />
                    Thanks, {form.name || 'traveler'}! Your India & Kerala trip brief is in. A specialist will reach out to {form.email} with a tailored itinerary and full INR quote shortly.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal className="detail-aside planner-summary" delay={0.1}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>Your trip at a glance</span>
          <h2 style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.02em' }}>Live itinerary brief</h2>
          <div className="summary-row">
            <span>Regions</span>
            <strong>{form.regions.length ? form.regions.join(', ') : 'Open to ideas'}</strong>
          </div>
          <div className="summary-row">
            <span>Duration</span>
            <strong>{form.duration}</strong>
          </div>
          <div className="summary-row">
            <span>Travel styles</span>
            <strong>{form.styles.length ? form.styles.join(', ') : 'A balanced mix'}</strong>
          </div>
          <div className="summary-row">
            <span>Budget / person</span>
            <strong className="tnum">{form.budget}</strong>
          </div>
          <div className="summary-row">
            <span>Travel party</span>
            <strong>{form.group} · {form.guests || '1'} {Number(form.guests) === 1 ? 'traveller' : 'travellers'}</strong>
          </div>
          <div className="summary-row">
            <span>Preferred dates</span>
            <strong>{form.dates || 'Flexible'}</strong>
          </div>
          <div className="planner-summary__note">
            <ShieldCheck size={18} style={{ color: 'var(--accent)', flex: 'none' }} />
            <p className="body-text" style={{ fontSize: 13 }}>Verified local hosts, transparent INR pricing and free changes up to 48 hours before check-in.</p>
          </div>
          <div className="detail-aside__row"><span><Star size={14} fill="currentColor" style={{ color: 'var(--accent)', verticalAlign: '-2px' }} /> Guest rating</span><span>Verified & reviewed</span></div>
          <div className="planner-summary__contact">
            <strong style={{ fontSize: 14 }}>Prefer to talk it through?</strong>
            <p className="body-text" style={{ fontSize: 13 }}>
              <a href="mailto:hello@keralatripbuddy.com">hello@keralatripbuddy.com</a> · <a href="tel:+914840001234">+91 484 000 1234</a>
            </p>
          </div>
        </ScrollReveal>
      </form>
    </main>
  )
}

/* ---------------- Seasonal deals ---------------- */
export function DealsPage() {
  const [tag, setTag] = useState('All Offers')
  const tags = ['All Offers', ...Array.from(new Set(seasonalDeals.map((d) => d.tag)))]
  const visible = tag === 'All Offers' ? seasonalDeals : seasonalDeals.filter((d) => d.tag === tag)

  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Deals' }]} />
        <SectionBadge>Seasonal Offers</SectionBadge>
        <h1>India & Kerala Deals Worth Planning Around</h1>
        <p className="body-text">Honeymoon specials, family island escapes, monsoon backwater rates and group road trips — every offer shows its full INR price upfront.</p>
      </ScrollReveal>

      <ScrollReveal className="filter-panel filter-panel--compact">
        <div className="filter-group">
          <span className="filter-label">Offer type</span>
          <div className="filter-pills" role="group" aria-label="Filter deals by type">
            {tags.map((t) => (
              <FilterPill key={t} active={tag === t} onClick={() => setTag(t)}>{t}</FilterPill>
            ))}
          </div>
        </div>
        <span className="results-count tnum">{visible.length} {visible.length === 1 ? 'offer' : 'offers'}</span>
      </ScrollReveal>

      <div className="card-grid deal-grid">
        {visible.map((d, i) => <DealCard key={d.slug} deal={d} delay={(i % 3) * 0.06} />)}
      </div>

      <div className="section-cta" style={{ gap: 14, flexWrap: 'wrap' }}>
        <Link to="/packages" className="pill-btn pill-btn--outline">Browse all packages <ArrowRight /></Link>
        <Link to="/custom-trip" className="pill-btn">Build a custom trip <ArrowRight /></Link>
      </div>
    </main>
  )
}

/* ---------------- Verified guest stories ---------------- */
const TESTIMONIAL_REGIONS = ['All', 'Kerala', ...indiaRegions]
const TRIP_TYPES = [
  'Honeymoon',
  'Family trip',
  'Solo escape',
  'Friends reunion',
  'Adventure',
  'Wellness retreat',
  'Cultural trip',
]
const TESTIMONIAL_STATS = [
  '4.9/5 Average Rating',
  '12k+ Guests Hosted',
  'All-India & Kerala',
  '100% Verified Stays',
]

export function TestimonialsPage() {
  const [region, setRegion] = useState('All')
  const [submitted, setSubmitted] = useState([])
  const [confirmation, setConfirmation] = useState('')
  const [form, setForm] = useState({
    name: '',
    region: 'Kerala',
    tripType: 'Honeymoon',
    rating: '5',
    story: '',
  })

  const stories = useMemo(() => [...submitted, ...allTestimonials], [submitted])
  const visible = region === 'All'
    ? stories
    : stories.filter((item) => item.region === region)

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setConfirmation('')
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const entry = {
      id: `guest-${Date.now()}`,
      name: form.name.trim(),
      meta: `${form.tripType} · ${form.region}`,
      region: form.region,
      tag: form.tripType,
      rating: Number(form.rating),
      date: 'Just now',
      packageTitle: '',
      packageLink: null,
      quote: form.story.trim(),
      avatar: testimonialAvatars[submitted.length % testimonialAvatars.length],
    }
    setSubmitted((prev) => [entry, ...prev])
    setRegion('All')
    setConfirmation(`Thank you, ${entry.name}! Your story is now live on our guest wall.`)
    setForm({ name: '', region: 'Kerala', tripType: 'Honeymoon', rating: '5', story: '' })
  }

  return (
    <main className="container page">
      <SeoHead />
      <ScrollReveal className="page-hero">
        <Breadcrumbs items={[{ label: 'Guest Stories' }]} />
        <SectionBadge>Verified Reviews</SectionBadge>
        <h1>Real Journeys, Told by the People Who Lived Them</h1>
        <p className="body-text">From Kerala backwaters to Himalayan passes, desert forts and island shores — read honest reviews from travellers hosted across India, then add your own story.</p>
        <div className="testimonials-stats">
          {TESTIMONIAL_STATS.map((stat) => (
            <span key={stat} className="testimonials-stats__pill">{stat}</span>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal className="filter-panel filter-panel--compact">
        <div className="filter-group">
          <span className="filter-label">Region</span>
          <div className="filter-pills" role="group" aria-label="Filter guest stories by region">
            {TESTIMONIAL_REGIONS.map((r) => (
              <FilterPill key={r} active={region === r} onClick={() => setRegion(r)}>{r}</FilterPill>
            ))}
          </div>
        </div>
        <span className="results-count tnum">{visible.length} {visible.length === 1 ? 'story' : 'stories'}</span>
      </ScrollReveal>

      <div className="testimonials-grid">
        {visible.map((item, i) => (
          <ScrollReveal key={item.id} delay={(i % 3) * 0.05}>
            <article className="testimonial-card testimonial-card--page" data-cursor="hover">
              <div className="testimonial-card__top">
                <img className="testimonial-card__avatar" src={item.avatar} alt={item.name} loading="lazy" decoding="async" />
                <div>
                  <div className="testimonial-card__name">{item.name}</div>
                  <div className="testimonial-card__meta">{item.meta}</div>
                </div>
                <span className="testimonial-card__tag">{item.tag}</span>
              </div>
              <div className="testimonial-card__rating" aria-label={`${item.rating} out of 5 stars`}>
                <span className="testimonial-card__stars">
                  {Array.from({ length: 5 }).map((_, s) => <Star key={s} />)}
                </span>
                <span className="tnum">{Number(item.rating).toFixed(1)}</span>
              </div>
              <p className="testimonial-card__quote">“{item.quote}”</p>
              <div className="testimonial-card__footer">
                <span className="testimonial-card__date">{item.date}</span>
                {item.packageLink && (
                  <Link to={item.packageLink} className="testimonial-card__package" data-cursor="hover">
                    {item.packageTitle} <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      <div style={{ marginTop: 120 }}>
        <ScrollReveal className="section-head">
          <SectionBadge>Your Turn</SectionBadge>
          <h2 className="section-title">Share Your Trip Story</h2>
          <p className="body-text">Travelled with Kerala Trip Buddy in Kerala or anywhere across India? Tell fellow travellers what made your journey memorable.</p>
        </ScrollReveal>

        <ScrollReveal>
          <form className="review-form" onSubmit={onSubmit}>
            <div className="review-form__grid">
              <div className="form-field">
                <label htmlFor="ts-name">Name</label>
                <input id="ts-name" type="text" required placeholder="Your name or travel group" value={form.name} onChange={update('name')} />
              </div>
              <div className="form-field">
                <label htmlFor="ts-region">Destination / Region</label>
                <select id="ts-region" value={form.region} onChange={update('region')}>
                  {TESTIMONIAL_REGIONS.filter((r) => r !== 'All').map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="ts-type">Trip Type</label>
                <select id="ts-type" value={form.tripType} onChange={update('tripType')}>
                  {TRIP_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="ts-rating">Rating</label>
                <select id="ts-rating" value={form.rating} onChange={update('rating')}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? 'star' : 'stars'}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="ts-story">Story / Review</label>
              <textarea id="ts-story" required placeholder="What did you love about your trip, your host or the place?" value={form.story} onChange={update('story')} />
            </div>
            <div className="review-form__actions">
              <button type="submit" className="pill-btn" data-cursor="hover">
                Post my story <ArrowRight />
              </button>
              <span className="body-text" style={{ fontSize: 13 }}>Your review appears instantly in the stories above.</span>
            </div>
            <AnimatePresence>
              {confirmation && (
                <motion.div
                  className="form-success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  role="status"
                >
                  <Check size={16} style={{ verticalAlign: '-3px', marginRight: 8 }} />
                  {confirmation}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </ScrollReveal>
      </div>
    </main>
  )
}
