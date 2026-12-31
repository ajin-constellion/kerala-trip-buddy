// Centralized SEO metadata & JSON-LD builders shared by the React app and the static HTML generator.
// Pure ES module: no React, DOM, or browser globals so Node can import it directly at build time.
import {
  destinations,
  events,
  faqs,
  journal,
  tours,
} from '../data/siteData.js'
import { indiaDestinations, indiaPackages } from '../data/indiaData.js'

export const SITE_URL = 'https://keralatripbuddy.com'
export const SITE_NAME = 'Kerala Trip Buddy'
export const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?auto=format&fit=crop&w=1200&q=80'
export const DEFAULT_IMAGE_ALT = 'Traditional houseboat cruising the palm-lined backwaters of Alleppey, Kerala'
export const DEFAULT_DESCRIPTION = 'Plan authentic Kerala trips with verified stays, Alleppey houseboats, Munnar tea hills and Fort Kochi tours, with honest INR pricing and local hosts.'

export const STATIC_PATHS = [
  '/',
  '/destinations',
  '/packages',
  '/india',
  '/custom-trip',
  '/deals',
  '/testimonials',
  '/events',
  '/about',
  '/journal',
  '/contact',
  '/faqs',
  '/privacy-policy',
  '/terms-of-service',
]

const title = (topic) => `${topic} | ${SITE_NAME}`

const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

export const escapeHtml = escapeXml

// JSON-LD safe for inline <script> tags and DOM textContent alike.
export const safeJsonLd = (value) => JSON.stringify(value)
  .replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e')
  .replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029')

export function normalizePath(pathname) {
  const [rawPath] = String(pathname || '/').split(/[?#]/)
  const clean = rawPath.replace(/\/+$/, '')
  return clean || '/'
}

export function absoluteUrl(path) {
  return `${SITE_URL}${normalizePath(path)}`
}

function trimText(text, max = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const trimmed = (lastSpace > Math.min(90, max * 0.5) ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '')
  return `${trimmed}…`
}

export function parseInrPrice(value) {
  if (typeof value !== 'string') return null
  const digits = value.replace(/[^0-9]/g, '')
  return digits ? Number(digits) : null
}

function parseIsoDate(value) {
  if (!value) return undefined
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString().slice(0, 10)
}

function parseNights(value) {
  const match = String(value || '').match(/(\d+)\s*night/i)
  return match ? `P${match[1]}N` : undefined
}

/* ---------------- Schema builders ---------------- */
export function travelAgencySchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE_URL}/#travelagency`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    image: DEFAULT_IMAGE,
    description: 'Kerala Trip Buddy curates verified stays, Alleppey houseboats, hill retreats, beach escapes and cultural tours across all 14 districts of Kerala, India, with transparent INR pricing and 24/7 local support.',
    areaServed: { '@type': 'AdministrativeArea', name: 'Kerala, India' },
    telephone: '+91 484 000 1234',
    email: 'hello@keralatripbuddy.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Fort Kochi',
      addressLocality: 'Ernakulam',
      addressRegion: 'Kerala',
      postalCode: '682001',
      addressCountry: 'IN',
    },
    priceRange: '₹₹',
  }
}

export function webSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    inLanguage: 'en-IN',
    publisher: { '@id': `${SITE_URL}/#travelagency` },
  }
}

export function faqPageSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/#faq`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function touristDestinationSchema({ name, description, image, url, region, highlights }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    '@id': `${url}#destination`,
    name,
    description,
    image,
    url,
    tourismType: region ? `${region}, India` : 'Kerala, India',
    ...(highlights?.length ? { description: `${description} Highlights include ${highlights.slice(0, 3).join(', ')}.` } : {}),
  }
}

export function touristTripSchema({ name, description, image, url, price, nights, category, region }) {
  const amount = parseInrPrice(price)
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    '@id': `${url}#trip`,
    name,
    description,
    image,
    url,
    touristType: category || 'Kerala heritage and nature tourism',
    ...(region ? { destination: { '@type': 'TouristDestination', name: region } } : {}),
    ...(parseNights(nights) ? { duration: parseNights(nights) } : {}),
    provider: { '@id': `${SITE_URL}/#travelagency` },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      ...(amount ? { price: String(amount) } : {}),
      availability: 'https://schema.org/InStock',
      url,
      itemCondition: 'https://schema.org/NewCondition',
    },
  }
}

export function eventSchema(event, url) {
  const amount = parseInrPrice(event.price)
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${url}#event`,
    name: event.title,
    description: event.description,
    image: event.bg || event.thumb,
    url,
    startDate: parseIsoDate(event.date),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: event.location,
      address: { '@type': 'PostalAddress', addressRegion: 'Kerala', addressCountry: 'IN' },
    },
    organizer: { '@id': `${SITE_URL}/#travelagency` },
    ...(amount ? {
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: String(amount),
        availability: 'https://schema.org/InStock',
        url,
      },
    } : {}),
  }
}

export function articleSchema(article, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: article.title,
    description: article.excerpt,
    image: article.image,
    url,
    datePublished: parseIsoDate(article.date),
    author: { '@id': `${SITE_URL}/#travelagency` },
    publisher: { '@id': `${SITE_URL}/#travelagency` },
    mainEntityOfPage: url,
    articleSection: article.category,
  }
}

/* ---------------- Route metadata ---------------- */
const STATIC_META = {
  '/': {
    title: title('Kerala Tours, Houseboats & Stays'),
    description: DEFAULT_DESCRIPTION,
    keywords: 'Kerala tour packages, Alleppey houseboat, Munnar stays, Wayanad resorts, Varkala beach, Fort Kochi, Kerala Trip Buddy',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/destinations': {
    title: title('Kerala Destinations & Tours'),
    description: 'Explore Munnar tea hills, Alleppey backwaters, Wayanad, Varkala, Fort Kochi and Kovalam with verified stays, handpicked tours and transparent INR pricing.',
    image: destinations[0].image,
    imageAlt: destinations[0].alt,
  },
  '/packages': {
    title: title('Kerala & India Tour Packages'),
    description: 'Browse 20 curated Kerala and India packages, from Alleppey houseboats to Rajasthan palaces and Ladakh passes, with honest INR prices and verified local hosts.',
    image: indiaPackages[0].heroImage || indiaPackages[0].image,
    imageAlt: indiaPackages[0].alt,
  },
  '/india': {
    title: title('Explore India Destinations'),
    description: 'Discover Jaipur, Ladakh, Goa, Kashmir, Varanasi and the Andamans with verified local hosts, honest INR pricing and 24/7 Buddy Support from Kerala Trip Buddy.',
    image: indiaDestinations[0].heroImage || indiaDestinations[0].image,
    imageAlt: indiaDestinations[0].alt,
  },
  '/custom-trip': {
    title: title('Custom India & Kerala Trip Planner'),
    description: 'Design a bespoke Kerala or India itinerary around your regions, pace, style and INR budget, with verified local hosts and a transparent custom quote.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/deals': {
    title: title('Kerala & India Travel Deals'),
    description: 'Find seasonal Kerala and India offers on houseboats, honeymoons, island escapes and group road trips, with full INR prices and savings shown upfront.',
    image: indiaPackages[2].heroImage || indiaPackages[2].image,
    imageAlt: indiaPackages[2].alt,
  },
  '/testimonials': {
    title: title('Verified Guest Stories & Reviews'),
    description: 'Read honest 4.9/5 guest reviews from travellers hosted across Kerala and India, from Alleppey houseboats to Himalayan passes, and share your own trip story.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/events': {
    title: title('Kerala Festivals & Events'),
    description: 'Plan around the Nehru Trophy Boat Race, Thrissur Pooram, Onam and coastal music retreats with verified local stays and upfront INR pricing.',
    image: events[0].bg,
    imageAlt: `${events[0].title} in ${events[0].location}, Kerala`,
  },
  '/about': {
    title: title('About Our Verified Local Stays'),
    description: 'Meet the Kerala Trip Buddy team behind 12,000+ hosted journeys: ID-checked local hosts, transparent INR pricing and 24/7 support across all 14 Kerala districts.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/journal': {
    title: title('Kerala Travel Journal & Guides'),
    description: 'Read field notes, slow travel guides and practical booking advice for Munnar, Alleppey houseboats and local Kerala hosts from the Kerala Trip Buddy journal.',
    image: journal[0].image,
    imageAlt: journal[0].title,
  },
  '/contact': {
    title: title('Contact & Book Your Kerala Trip'),
    description: 'Tell Kerala Trip Buddy where you want to go and get verified stays, Alleppey houseboats and honest INR pricing from a real local travel specialist.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/faqs': {
    title: title('Kerala Travel FAQs & Booking Help'),
    description: 'Get clear answers on the best time to visit Kerala, houseboat pricing, UPI payments, monsoon travel, flexible cancellation and verified local hosts.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/privacy-policy': {
    title: title('Privacy Policy'),
    description: 'Learn how Kerala Trip Buddy collects, uses and protects your booking and personal data, including cookie choices and your privacy rights.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
  '/terms-of-service': {
    title: title('Terms of Service'),
    description: 'Read the booking, cancellation, INR payment and verified-host terms that apply when you plan or reserve a trip with Kerala Trip Buddy.',
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
  },
}

function buildStaticMeta(path) {
  const base = STATIC_META[path]
  const canonical = absoluteUrl(path)
  const jsonLd = [travelAgencySchema(), webSiteSchema()]

  if (path === '/' || path === '/faqs') jsonLd.push(faqPageSchema())
  if (path === '/destinations') {
    jsonLd.push(breadcrumbSchema([{ name: 'Destinations', path }]))
  } else if (path !== '/') {
    jsonLd.push(breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: base.title.replace(` | ${SITE_NAME}`, ''), path },
    ]))
  }

  return {
    path,
    ...base,
    canonical,
    ogType: 'website',
    robots: 'index, follow',
    jsonLd,
    notFound: false,
  }
}

function buildDynamicMeta(path) {
  const canonical = absoluteUrl(path)
  const baseSchemas = [travelAgencySchema(), webSiteSchema()]

  let match
  if ((match = path.match(/^\/destinations\/tours\/([a-z0-9-]+)$/))) {
    const item = tours.find((t) => t.slug === match[1])
    if (!item) return null
    return {
      path,
      title: title(item.title),
      description: `${item.title}: ${item.subtitle}. From ${item.price} for ${item.nights} with verified hosts and INR pricing.`,
      keywords: `${item.title}, Kerala tour, ${item.category}, Alleppey houseboat, Kerala Trip Buddy`,
      image: item.image,
      imageAlt: `${item.title} — ${item.subtitle}`,
      canonical,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: [
        ...baseSchemas,
        touristTripSchema({ name: item.title, description: item.description, image: item.image, url: canonical, price: item.price, nights: item.nights, category: item.category, region: 'Kerala' }),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Destinations', path: '/destinations' },
          { name: item.title, path },
        ]),
      ],
      notFound: false,
    }
  }

  if ((match = path.match(/^\/destinations\/([a-z0-9-]+)$/))) {
    const dest = destinations.find((d) => d.slug === match[1])
    if (!dest) return null
    return {
      path,
      title: title(`${dest.name}, Kerala Stays & Tours`),
      description: `${dest.name}, ${dest.region}: ${dest.subtitle}. Verified stays and tours from ${dest.startingPrice} with honest INR pricing.`,
      keywords: `${dest.name} Kerala, ${dest.name} stays, ${dest.region}, Kerala Trip Buddy`,
      image: dest.image,
      imageAlt: dest.alt,
      canonical,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: [
        ...baseSchemas,
        touristDestinationSchema({ name: dest.name, description: dest.description, image: dest.image, url: canonical, region: dest.region, highlights: dest.highlights }),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Destinations', path: '/destinations' },
          { name: dest.name, path },
        ]),
      ],
      notFound: false,
    }
  }

  if ((match = path.match(/^\/packages\/([a-z0-9-]+)$/))) {
    const pkg = indiaPackages.find((p) => p.slug === match[1])
    if (!pkg) {
      // Kerala tours are also resolvable at /packages/:slug; canonicalize them to their tour page.
      const keralaTour = tours.find((t) => t.slug === match[1])
      if (keralaTour) return buildDynamicMeta(`/destinations/tours/${keralaTour.slug}`)
      return null
    }
    return {
      path,
      title: title(pkg.title),
      description: `${pkg.title}: ${pkg.subtitle}. From ${pkg.price} for ${pkg.nights} with verified hosts and INR pricing.`,
      keywords: `${pkg.title}, ${pkg.region} tour package, India tour packages, Kerala Trip Buddy`,
      image: pkg.heroImage || pkg.image,
      imageAlt: pkg.alt || pkg.title,
      canonical,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: [
        ...baseSchemas,
        touristTripSchema({ name: pkg.title, description: pkg.description, image: pkg.heroImage || pkg.image, url: canonical, price: pkg.price, nights: pkg.nights, category: pkg.category, region: pkg.region }),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Packages', path: '/packages' },
          { name: pkg.title, path },
        ]),
      ],
      notFound: false,
    }
  }

  if ((match = path.match(/^\/india\/([a-z0-9-]+)$/))) {
    const dest = indiaDestinations.find((d) => d.slug === match[1])
    if (!dest) return null
    return {
      path,
      title: title(`${dest.name} Travel Guide`),
      description: `${dest.name}, ${dest.regionGroup}: ${dest.subtitle}. Tours from ${dest.startingPrice} with verified hosts and honest INR pricing.`,
      keywords: `${dest.name}, ${dest.region}, India tour packages, Kerala Trip Buddy`,
      image: dest.heroImage || dest.image,
      imageAlt: dest.alt,
      canonical,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: [
        ...baseSchemas,
        touristDestinationSchema({ name: dest.name, description: dest.description, image: dest.heroImage || dest.image, url: canonical, region: dest.region || dest.regionGroup, highlights: dest.highlights }),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Explore India', path: '/india' },
          { name: dest.name, path },
        ]),
      ],
      notFound: false,
    }
  }

  if ((match = path.match(/^\/events\/([a-z0-9-]+)$/))) {
    const event = events.find((e) => e.slug === match[1])
    if (!event) return null
    return {
      path,
      title: title(event.title),
      description: `${event.title} (${event.category}) in ${event.location} on ${event.date}. Verified local stays and guide arrangements from ${event.price} per person.`,
      keywords: `${event.title}, ${event.location}, Kerala festivals, Kerala Trip Buddy`,
      image: event.bg,
      imageAlt: `${event.title} — ${event.location}, Kerala`,
      canonical,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: [
        ...baseSchemas,
        eventSchema(event, canonical),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
          { name: event.title, path },
        ]),
      ],
      notFound: false,
    }
  }

  if ((match = path.match(/^\/journal\/([a-z0-9-]+)$/))) {
    const article = journal.find((a) => a.slug === match[1])
    if (!article) return null
    return {
      path,
      title: title(article.title),
      description: trimText(article.excerpt, 158),
      keywords: `${article.title}, Kerala travel journal, ${article.category}, Kerala Trip Buddy`,
      image: article.image,
      imageAlt: article.title,
      canonical,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: [
        ...baseSchemas,
        articleSchema(article, canonical),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/journal' },
          { name: article.title, path },
        ]),
      ],
      notFound: false,
    }
  }

  return null
}

export function buildRouteSeo(pathname, { notFound = false } = {}) {
  const path = normalizePath(pathname)

  if (notFound) {
    return {
      path,
      title: title('Page Not Found'),
      description: 'We could not find that page on Kerala Trip Buddy. Explore verified Kerala stays, Alleppey houseboats, India packages and handpicked tours from here.',
      keywords: '',
      image: DEFAULT_IMAGE,
      imageAlt: DEFAULT_IMAGE_ALT,
      canonical: absoluteUrl(path),
      ogType: 'website',
      robots: 'noindex, follow',
      jsonLd: [travelAgencySchema(), webSiteSchema()],
      notFound: true,
    }
  }

  if (STATIC_META[path]) return buildStaticMeta(path)
  return buildDynamicMeta(path) || buildRouteSeo(path, { notFound: true })
}

export function getAllSeoRoutes() {
  return [
    ...STATIC_PATHS,
    ...destinations.map((d) => `/destinations/${d.slug}`),
    ...tours.map((t) => `/destinations/tours/${t.slug}`),
    ...indiaPackages.map((p) => `/packages/${p.slug}`),
    ...indiaDestinations.map((d) => `/india/${d.slug}`),
    ...events.map((e) => `/events/${e.slug}`),
    ...journal.map((a) => `/journal/${a.slug}`),
  ]
}
