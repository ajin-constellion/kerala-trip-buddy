import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { partners } from '../data/siteData'
import ScrollReveal from './ScrollReveal'

const emblems = [
  // Backwater Trails — sun over waves
  <g key="0">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" fill="none" />
    <path d="M2 17c2.5-2 5-2 7.5 0s5 2 7.5 0 3-1.5 5-0.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    <path d="M2 21c2.5-2 5-2 7.5 0s5 2 7.5 0 3-1.5 5-0.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
  </g>,
  // Malabar Journeys — heritage arch
  <g key="1">
    <path d="M3 6h18M5 10h14M7 10v11M17 10v11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    <path d="M4 4c5 1.6 11 1.6 16 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
  </g>,
  // Spice Coast Guides — compass star
  <g key="2">
    <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </g>,
  // Nilgiri Escapes — Western Ghats peaks
  <g key="3">
    <path d="M2 19l6-10 4 6 3-4 7 8H2z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
    <circle cx="17" cy="6" r="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
  </g>,
  // Muziris Heritage — temple ridge
  <g key="4">
    <path d="M2 18l4-7 4 4 4-9 4 7 4-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M2 21h20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </g>,
  // Kovalam Surf Co — coastal tile
  <g key="5">
    <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.7" fill="none" />
    <path d="M12 4l8 8-8 8-8-8z" stroke="currentColor" strokeWidth="1.5" fill="none" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </g>,
  // Wayanad Roots — palm leaf
  <g key="6">
    <path d="M12 21c0-7 2-12 8-17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    <path d="M12 15C8 15 5 12 4 8c4 0 7 2 8 7M14 11c0-4 3-7 7-7 0 4-3 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>,
  // Periyar Safaris — lighthouse / beacon
  <g key="7">
    <path d="M9 21l1.5-11h3L15 21H9z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
    <path d="M9.5 10h5M10.5 7h3M12 3v4M4 8l3 1M20 8l-3 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
  </g>,
]

export default function PartnersGrid() {
  return (
    <section className="section">
      <div className="container">
        <ScrollReveal>
          <div className="partners-grid">
            <div className="partner-cell partner-cell--intro">
              <h3>Trusted by Kerala’s best local partners</h3>
            </div>

            {partners.map((name, i) => (
              <div className="partner-cell" key={name} data-cursor="hover">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{emblems[i]}</svg>
                <span>{name}</span>
              </div>
            ))}

            <div className="partner-cell partner-cell--cta">
              <h3>Become a partner and grow your brand</h3>
              <Link to="/contact" className="pill-btn pill-btn--small" data-cursor="hover">
                Contact Us <ArrowRight />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
