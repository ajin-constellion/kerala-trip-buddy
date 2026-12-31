import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, Check } from 'lucide-react'
import BrandLogo from './BrandLogo'
import { footerContent } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

const socials = [
  {
    name: 'Instagram',
    svg: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.7" fill="none" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" fill="none" />
        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
      </>
    ),
  },
  {
    name: 'X',
    svg: <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  },
  {
    name: 'Facebook',
    svg: <path d="M14.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.5 1.6-1.5h1.6V3.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.4H8.6V13h2.7v8z" fill="currentColor" />,
  },
  {
    name: 'Pinterest',
    svg: (
      <>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" fill="none" />
        <path d="M10 19l1.4-5.6m0 0c-.6-1 0-2.6 1.3-2.6 1.3 0 2 1 2 2.3 0 1.9-1 3.1-2.3 3.1-.6 0-1.1-.3-1.3-.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </>
    ),
  },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  const backToTop = () => {
    window.__lenis?.scrollTo(0, { duration: 1.2 })
    if (!window.__lenis) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer>
      <div className="container">
        <ScrollReveal>
          <div className="cta-banner">
            <div className="cta-banner__img" style={{ backgroundImage: `url("${footerContent.ctaImage}")` }} role="img" aria-label="Golden sunset over Kovalam Lighthouse Beach, Kerala" />
            <div className="cta-banner__content">
              <SectionBadge light>{footerContent.ctaBadge}</SectionBadge>
              <h2>{footerContent.ctaTitle}</h2>
              <p className="body-text">{footerContent.ctaBody}</p>
              <Link to="/contact" className="pill-btn" data-cursor="hover">
                {footerContent.ctaButton} <ArrowRight />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        <div className="footer-main">
          <div className="footer-brand">
            <BrandLogo />
            <p>{footerContent.brandDescription}</p>
            <div className="social-row">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={`https://www.${s.name.toLowerCase()}.com`}
                  target="_blank"
                  rel="noreferrer"
                  className="social-btn"
                  aria-label={s.name}
                  data-cursor="hover"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">{s.svg}</svg>
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <div className="footer-links">
              {footerContent.explore.map((link) => (
                <Link key={link.label} to={link.to} data-cursor="hover">{link.label}</Link>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h3>Company</h3>
            <div className="footer-links">
              {footerContent.company.map((link) => (
                <Link key={link.label} to={link.to} data-cursor="hover">{link.label}</Link>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h3>Stay Inspired</h3>
            <p className="body-text" style={{ fontSize: 14 }}>{footerContent.stayInspired}</p>
            <form className="subscribe-form" onSubmit={onSubmit}>
              <input
                type="email"
                className="subscribe-input"
                placeholder="Enter your email"
                aria-label="Email address"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setSubscribed(false) }}
                required
              />
              <button type="submit" className="pill-btn pill-btn--small" data-cursor="hover">
                Subscribe <ArrowRight />
              </button>
            </form>
            {subscribed && (
              <p className="subscribe-feedback" role="status">
                <Check size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Thanks for subscribing! Travel inspiration is on its way.
              </p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <span>{footerContent.copyright}</span>
            <span>{footerContent.credit}</span>
          </div>
          <div className="footer-bottom__links">
            {footerContent.legal.map((link) => (
              <Link key={link.label} to={link.to} data-cursor="hover">{link.label}</Link>
            ))}
            <button type="button" className="back-to-top" onClick={backToTop} data-cursor="hover">
              Back to top <ArrowUp />
            </button>
          </div>
        </div>
      </div>

      <div className="footer-watermark" aria-hidden="true">
        <svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMax meet">
          <text x="600" y="165" textAnchor="middle" fontSize="124" textLength="1150" lengthAdjust="spacingAndGlyphs">Kerala Trip Buddy</text>
        </svg>
      </div>
    </footer>
  )
}
