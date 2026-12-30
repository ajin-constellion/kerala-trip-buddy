import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { howToBook } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

export default function HowToBook() {
  return (
    <section className="section">
      <div className="container">
        <ScrollReveal className="section-head">
          <SectionBadge>{howToBook.pill}</SectionBadge>
          <h2 className="section-title">{howToBook.title}</h2>
        </ScrollReveal>

        <div className="steps-layout">
          <ScrollReveal className="steps-left" y={40}>
            <h3>{howToBook.subtitleTitle}</h3>
            <p className="body-text">{howToBook.subtitle}</p>
            <div>
              <Link to="/contact" className="pill-btn" data-cursor="hover">
                Book Your Escape <ArrowRight />
              </Link>
            </div>
            <div className="steps-boardwalk">
              <img src={howToBook.boardwalk} alt="Traditional Kerala houseboat cruising the Alleppey backwaters" loading="lazy" decoding="async" />
            </div>
          </ScrollReveal>

          <div className="steps-list">
            {howToBook.steps.map((step, i) => (
              <ScrollReveal key={step.number} className="step-row" delay={i * 0.08} y={24}>
                <span className="step-num tnum">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p className="body-text">{step.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
