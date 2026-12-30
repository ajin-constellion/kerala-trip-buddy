import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { faqs } from '../data/siteData'
import ScrollReveal, { EASE, SectionBadge } from './ScrollReveal'

export default function FaqSection() {
  const [openSet, setOpenSet] = useState(() => new Set())

  const toggle = (i) => {
    setOpenSet((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  return (
    <section className="section">
      <div className="container">
        <ScrollReveal className="section-head section-head--split">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 20 }}>
            <SectionBadge>Got Questions?</SectionBadge>
            <h2 className="section-title section-title--left">Frequently Asked Questions</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24, maxWidth: 420 }}>
            <p className="body-text">
              Answers to your questions about Kerala weather, houseboats, UPI payments, airport transfers and flexible bookings, so you can plan with confidence.
            </p>
            <Link to="/faqs" className="pill-btn pill-btn--outline pill-btn--small" data-cursor="hover">
              View All FAQs <ArrowRight />
            </Link>
          </div>
        </ScrollReveal>

        <div className="faq-grid">
          {faqs.map((item, i) => {
            const isOpen = openSet.has(i)
            return (
              <ScrollReveal key={item.question} delay={(i % 2) * 0.06} y={24}>
                <div className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                    data-cursor="hover"
                  >
                    <span>{item.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      <svg viewBox="0 0 14 14" fill="none">
                        <path d="M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path className="bar-v" d="M7 1v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-answer-${i}`}
                        className="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.36, ease: EASE }}
                        style={{ overflow: 'hidden' }}
                      >
                        {item.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
