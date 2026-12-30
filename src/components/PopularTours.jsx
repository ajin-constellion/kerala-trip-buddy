import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { tours } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

export default function PopularTours() {
  return (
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
          <Link to="/destinations" className="pill-btn" data-cursor="hover">
            Explore All Tours <ArrowRight />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}
