import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import HologramCrest from './HologramCrest';
import TiltedCard from './TiltedCard';

export default function AboutFaqSection({ resolvedTheme }) {
  const { content } = useContent();
  const { meta, faqs, legacyStats, departments } = content;
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  return (
    <section id="about" className="section section--surface">
      <div className="container">
        <div className="about-grid">
          <div className="about-legacy">
            <span className="section-pill">Silver Jubilee legacy</span>
            <h2 className="section-header__title">
              25 years of engineering at ANITS
            </h2>
            <p className="about-desc">
              Celebrating its Silver Jubilee milestone,{' '}
              <strong>{meta.institution}</strong> hosts{' '}
              <strong>{meta.name}</strong> from{' '}
              <strong>{meta.dates}</strong>. Orchestrated by {meta.organizer}{' '}
              alongside all {departments.length} departmental associations, the
              symposium bridges software engineering, silicon design, robotics,
              clean energy, chemical catalysis, and structural innovation.
            </p>

            <div className="legacy-stats-grid">
              {legacyStats.map((stat) => (
                <TiltedCard key={stat.label} className="legacy-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </TiltedCard>
              ))}
            </div>
          </div>

          <div className="faq-column">
            <span className="section-pill">Delegate guide and FAQ</span>
            <div className="faq-list">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.q}
                    className={`faq-item ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={17}
                        className={`chevron-icon ${isOpen ? 'is-open' : ''}`}
                      />
                    </button>
                    {isOpen && <p className="faq-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <HologramCrest resolvedTheme={resolvedTheme} />
      </div>
    </section>
  );
}
