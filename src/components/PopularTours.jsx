import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { tours } from '../data/siteData'
import { indiaDestinations } from '../data/indiaData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

const featuredIndia = ['jaipur-udaipur', 'leh-ladakh', 'goa', 'andaman-islands']
  .map((slug) => indiaDestinations.find((d) => d.slug === slug))
  .filter(Boolean)

export default function PopularTours() {
  return (
    <>
      <section className="section">
        <div className="container">
          <ScrollReveal className="section-head">
            <SectionBadge>Popular Tours</SectionBadge>
            <h2 className="section-title">Kerala Tours Our Travelers Love Most</h2>
          </ScrollReveal>

          <div className="card-grid card-grid--4">
            {tours.map((tour, i) => (
              <ScrollReveal key={tour.slug} delay={(i % 4) * 0.07}>
                <Link to={`/destinations/tours/${tour.slug}`} className="tour-card" data-cursor="hover">
                  <div className="tour-card__media">
                    <img src={tour.image} alt={`${tour.title} in Kerala — ${tour.subtitle}`} loading="lazy" decoding="async" />
                    <span className="tour-card__category">{tour.category}</span>
                  </div>
                  <div className="tour-card__body">
                    <h3 className="tour-card__title">{tour.title}</h3>
                    <p className="tour-card__subtitle">{tour.subtitle}</p>
                    <div className="tour-card__footer">
                      <span className="tour-card__price">From <strong className="tnum">{tour.price}</strong></span>
                      <span className="tour-card__nights">{tour.nights}</span>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="section-cta" delay={0.1}>
            <Link to="/packages" className="pill-btn" data-cursor="hover">
              View All India & Kerala Packages <ArrowRight />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ScrollReveal className="section-head section-head--split">
            <div>
              <SectionBadge>Beyond Kerala</SectionBadge>
              <h2 className="section-title" style={{ marginTop: 20 }}>Explore India With The Same Local Care</h2>
            </div>
            <Link to="/india" className="pill-btn pill-btn--outline" data-cursor="hover">
              All India Destinations <ArrowRight />
            </Link>
          </ScrollReveal>

          <div className="card-grid card-grid--4">
            {featuredIndia.map((d, i) => (
              <ScrollReveal key={d.slug} delay={(i % 4) * 0.07}>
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

          <ScrollReveal className="section-cta" delay={0.1}>
            <Link to="/custom-trip" className="pill-btn pill-btn--outline" data-cursor="hover">
              Plan a Custom India Trip <ArrowRight />
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  )
}
