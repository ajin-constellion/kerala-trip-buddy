import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { destinations } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

export default function TopDestinations() {
  return (
    <section className="section" id="destinations">
      <div className="container">
        <ScrollReveal className="section-head">
          <SectionBadge>Popular Destinations</SectionBadge>
          <h2 className="section-title">Kerala Escapes Loved By Every Kind Of Traveler</h2>
        </ScrollReveal>

        <div className="card-grid card-grid--4">
          {destinations.slice(0, 4).map((dest, i) => (
            <ScrollReveal key={dest.slug} delay={i * 0.08}>
              <Link to={`/destinations/${dest.slug}`} className="destination-card" data-cursor="hover">
                <img src={dest.image} alt={dest.alt} loading="lazy" decoding="async" />
                <div className="destination-card__gradient" />
                <div className="destination-card__info">
                  <span className="destination-card__title">{dest.name}</span>
                  <span className="destination-card__subtitle">{dest.subtitle}</span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="section-cta" delay={0.1}>
          <Link to="/destinations" className="pill-btn" data-cursor="hover">
            View All Destinations <ArrowRight />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}
