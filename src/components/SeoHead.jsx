import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_NAME, buildRouteSeo, safeJsonLd } from '../utils/seo'

function setMeta(attribute, key, content) {
  if (content === undefined || content === null) return
  let el = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (content === '') {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attribute, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export default function SeoHead({ notFound = false }) {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = buildRouteSeo(pathname, { notFound })

    document.title = meta.title
    setMeta('name', 'description', meta.description)
    setMeta('name', 'keywords', meta.keywords || '')
    setMeta('name', 'robots', meta.robots)
    setCanonical(meta.canonical)

    setMeta('property', 'og:type', meta.ogType)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:locale', 'en_IN')
    setMeta('property', 'og:url', meta.canonical)
    setMeta('property', 'og:title', meta.title)
    setMeta('property', 'og:description', meta.description)
    setMeta('property', 'og:image', meta.image)
    setMeta('property', 'og:image:alt', meta.imageAlt)
    setMeta('property', 'og:image:width', '1200')
    setMeta('property', 'og:image:height', '630')

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:url', meta.canonical)
    setMeta('name', 'twitter:title', meta.title)
    setMeta('name', 'twitter:description', meta.description)
    setMeta('name', 'twitter:image', meta.image)
    setMeta('name', 'twitter:image:alt', meta.imageAlt)

    // Replace only SeoHead-managed JSON-LD (including the base index.html scripts)
    // so navigation never duplicates structured data.
    document.head.querySelectorAll('script[data-seo-ld="true"]').forEach((node) => node.remove())
    for (const schema of meta.jsonLd) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute('data-seo-ld', 'true')
      script.textContent = safeJsonLd(schema)
      document.head.appendChild(script)
    }
  }, [pathname, notFound])

  return null
}
