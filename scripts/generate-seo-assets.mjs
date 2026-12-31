// Post-build SEO asset generator: sitemap.xml + per-route static HTML meta shells.
// Imports only pure JS data/utility modules (no React or DOM).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  SITE_NAME,
  SITE_URL,
  buildRouteSeo,
  escapeHtml,
  getAllSeoRoutes,
  safeJsonLd,
} from '../src/utils/seo.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const PUBLIC = join(ROOT, 'public')
const TEMPLATE = join(DIST, 'index.html')
const LASTMOD = new Date().toISOString().slice(0, 10)

if (!existsSync(TEMPLATE)) {
  throw new Error(`Missing ${TEMPLATE}. Run "vite build" first.`)
}

const routes = getAllSeoRoutes()

/* ---------------- 1. Sitemap ---------------- */
function sitemapPriority(path) {
  if (path === '/') return '1.0'
  if (path === '/destinations' || path === '/packages' || path === '/india') return '0.9'
  if (path.startsWith('/destinations/tours/') || path.startsWith('/packages/') || path.startsWith('/india/') || path.startsWith('/destinations/')) return '0.8'
  if (path.startsWith('/events/') || path.startsWith('/journal/')) return '0.7'
  if (path === '/deals' || path === '/custom-trip' || path === '/contact' || path === '/faqs') return '0.7'
  return '0.6'
}

function sitemapChangefreq(path) {
  if (path === '/') return 'weekly'
  if (path === '/privacy-policy' || path === '/terms-of-service') return 'yearly'
  if (path.startsWith('/journal/') || path.startsWith('/events/') || path === '/deals') return 'monthly'
  return 'weekly'
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map((path) => [
    '  <url>',
    `    <loc>${escapeHtml(`${SITE_URL}${path}`)}</loc>`,
    `    <lastmod>${LASTMOD}</lastmod>`,
    `    <changefreq>${sitemapChangefreq(path)}</changefreq>`,
    `    <priority>${sitemapPriority(path)}</priority>`,
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n')

writeFileSync(join(PUBLIC, 'sitemap.xml'), sitemap, 'utf8')
writeFileSync(join(DIST, 'sitemap.xml'), sitemap, 'utf8')

/* ---------------- 2. Per-route static HTML shells ---------------- */
const indexHtml = readFileSync(TEMPLATE, 'utf8')

function stripManagedHead(html) {
  return html
    .replace(/\s*<meta\s+name="(?:description|keywords|robots)"[^>]*\/?>\n?/gi, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*\/?>\n?/gi, '')
    .replace(/\s*<meta\s+property="og:[^"]+"[^>]*\/?>\n?/gi, '')
    .replace(/\s*<meta\s+name="twitter:[^"]+"[^>]*\/?>\n?/gi, '')
    .replace(/\s*<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\n?/gi, '')
}

function buildHtmlShell(baseHtml, meta) {
  let html = stripManagedHead(baseHtml)

  const metaTags = [
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    ...(meta.keywords ? [`<meta name="keywords" content="${escapeHtml(meta.keywords)}" />`] : []),
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
  ].join('\n    ')

  const jsonLd = meta.jsonLd
    .map((schema) => `<script type="application/ld+json" data-seo-ld="true">${safeJsonLd(schema)}</script>`)
    .join('\n    ')

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(meta.title)}</title>\n    ${metaTags}`,
  )
  html = html.replace('</head>', `    ${jsonLd}\n  </head>`)
  return html
}

for (const path of routes) {
  const meta = buildRouteSeo(path)
  const shell = buildHtmlShell(indexHtml, meta)
  const outFile = path === '/' ? TEMPLATE : join(DIST, path.replace(/^\/+/, ''), 'index.html')
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, shell, 'utf8')
}

console.log(`SEO assets generated: ${routes.length} sitemap URLs, ${routes.length} HTML shells, lastmod ${LASTMOD}`)
