import { Link } from 'react-router-dom'
import { journal } from '../data/siteData'
import ScrollReveal, { SectionBadge } from './ScrollReveal'

export default function JournalSection() {
  return (
    <section className="section">
      <div className="container">
        <ScrollReveal className="section-head">
          <SectionBadge>Journal</SectionBadge>
          <h2 className="section-title">Stories and Tips From Kerala’s Road</h2>
        </ScrollReveal>

        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }} data-journal-grid>
          {journal.map((article, i) => (
            <ScrollReveal key={article.slug} delay={i * 0.08}>
              <Link to={`/journal/${article.slug}`} className="journal-card" data-cursor="hover">
                <div className="journal-card__media">
                  <img src={article.image} alt={`${article.title} — Kerala travel journal`} loading="lazy" decoding="async" />
                  <span className="journal-card__category">{article.category}</span>
                </div>
                <div className="journal-card__meta tnum">
                  {article.date} · {article.readTime}
                </div>
                <h3 className="journal-card__title">{article.title}</h3>
                <p className="journal-card__excerpt">{article.excerpt}</p>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
