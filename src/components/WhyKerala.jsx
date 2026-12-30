import { whyKerala, whyKeralaImage } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

export default function WhyKerala() {
  return (
    <section className="section">
      <div className="container">
        <div className="split-section">
          <ScrollReveal y={48}>
            <div className="split-media">
              <img
                src={whyKeralaImage.src}
                alt={whyKeralaImage.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
          </ScrollReveal>

          <div>
            <ScrollReveal>
              <SectionBadge>Why Kerala Trip Buddy</SectionBadge>
              <h2 className="section-title section-title--left" style={{ marginTop: 24 }}>
                Stay well, wander freely.
              </h2>
              <p className="body-text" style={{ marginTop: 20, maxWidth: 520 }}>
                Everything you need to book Kerala with peace of mind, whether you’re travelling with family, friends, a partner or on your own.
              </p>
            </ScrollReveal>

            <div className="feature-grid">
              {whyKerala.map((item, i) => (
                <ScrollReveal key={item.number} delay={i * 0.08} y={28}>
                  <div className="feature-card" data-cursor="hover">
                    <span className="feature-number tnum">{item.number}</span>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
