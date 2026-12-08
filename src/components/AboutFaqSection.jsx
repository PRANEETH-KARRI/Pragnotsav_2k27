import { useState } from 'react';
import { ChevronDown, Compass, HelpCircle } from 'lucide-react';
import { FEST_FAQS, FEST_META, SILVER_JUBILEE_STATS } from '../data/festData';
import TiltedCard from './TiltedCard';

export default function AboutFaqSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  return (
    <section id="about" className="section section--surface">
      <div className="container">
        <div className="about-grid">
          <div className="about-legacy">
            <span className="section-pill">
              <Compass size={14} />
              Silver Jubilee Legacy
            </span>
            <h2 className="section-header__title">
              25 Years of Engineering Excellence at ANITS
            </h2>
            <p className="about-desc">
              Celebrating its Silver Jubilee milestone,{' '}
              <strong>{FEST_META.institution}</strong> hosts{' '}
              <strong>{FEST_META.name}</strong> from{' '}
              <strong>{FEST_META.dates}</strong>. Orchestrated by the ANITS
              Student Council alongside nine departmental associations, the
              symposium bridges software engineering, silicon design, robotics,
              clean energy, chemical catalysis, and structural innovation.
            </p>

            <div className="legacy-stats-grid">
              {SILVER_JUBILEE_STATS.map((stat) => (
                <TiltedCard key={stat.label} className="legacy-stat" maxTilt={6}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </TiltedCard>
              ))}
            </div>
          </div>

          <div className="faq-column">
            <span className="section-pill">
              <HelpCircle size={14} />
              Delegate Guide &amp; FAQ
            </span>
            <div className="faq-list">
              {FEST_FAQS.map((item, idx) => {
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
      </div>
    </section>
  );
}
