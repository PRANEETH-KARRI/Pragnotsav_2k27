import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useContent } from '../../content/ContentContext';

/* Questions and answers, a page of its own opened from the footer. Edited in Sys Admin. */
export default function FaqPage() {
  const { faqs } = useContent().content;
  const [open, setOpen] = useState(-1);

  return (
    <main id="main-content" className="branch-page section" tabIndex={-1}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">FAQ</span>
            <h1 className="section-header__title">Questions and answers</h1>
          </div>
        </div>
        <div className="faq-list">
          {faqs.map((item, idx) => {
            const isOpen = open === idx;
            return (
              <div key={item.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                <button type="button" className="faq-trigger" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : idx)}>
                  <span>{item.q}</span>
                  <ChevronDown size={17} className={`chevron-icon ${isOpen ? 'is-open' : ''}`} />
                </button>
                {isOpen && <p className="faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
