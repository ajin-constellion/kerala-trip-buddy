import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  centerReelPhotos,
  testimonialsLeft,
  testimonialsRight,
} from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

function TestimonialCard({ item }) {
  return (
    <article className="testimonial-card" data-cursor="hover">
      <div className="testimonial-card__top">
        <img className="testimonial-card__avatar" src={item.avatar} alt={item.name} loading="lazy" decoding="async" />
        <div>
          <div className="testimonial-card__name">{item.name}</div>
          <div className="testimonial-card__meta">{item.meta}</div>
        </div>
        <span className="testimonial-card__tag">{item.tag}</span>
      </div>
      <p className="testimonial-card__quote">“{item.quote}”</p>
      <div className="testimonial-card__stars" aria-label="5 out of 5 stars">
        {Array.from({ length: 5 }).map((_, i) => <Star key={i} />)}
      </div>
    </article>
  )
}

function PhotoSet() {
  return (
    <div className="marquee-set">
      {centerReelPhotos.map((item, i) => (
        <div className="marquee-photo" key={`${item.src}-${i}`}>
          <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
          {i % 2 === 0 && <span className="marquee-photo__pill">Guest stories</span>}
        </div>
      ))}
    </div>
  )
}

export default function TestimonialsMarquee() {
  return (
    <section className="section">
      <div className="container">
        <ScrollReveal className="section-head">
          <SectionBadge>Guest Stories</SectionBadge>
          <h2 className="section-title">Words from the travelers we’ve hosted.</h2>
        </ScrollReveal>

        <div className="marquee-wrap">
          <div className="marquee-cols">
            <div className="marquee-column marquee-column--left" aria-label="Guest stories">
              <div className="marquee-track">
                <div className="marquee-set">
                  {testimonialsLeft.map((item) => <TestimonialCard key={item.name} item={item} />)}
                </div>
                <div className="marquee-set" aria-hidden="true">
                  {testimonialsLeft.map((item) => <TestimonialCard key={`dup-${item.name}`} item={item} />)}
                </div>
              </div>
            </div>

            <div className="marquee-column marquee-column--photos" aria-hidden="true">
              <div className="marquee-photo-reel">
                <PhotoSet />
                <PhotoSet />
              </div>
            </div>

            <div className="marquee-column" aria-label="More guest stories">
              <div className="marquee-track marquee-track--down">
                <div className="marquee-set">
                  {testimonialsRight.map((item) => <TestimonialCard key={item.name} item={item} />)}
                </div>
                <div className="marquee-set" aria-hidden="true">
                  {testimonialsRight.map((item) => <TestimonialCard key={`dup-${item.name}`} item={item} />)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="marquee-cta">
          <Link to="/testimonials" className="pill-btn pill-btn--outline" data-cursor="hover">
            Read All Guest Stories <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  )
}
