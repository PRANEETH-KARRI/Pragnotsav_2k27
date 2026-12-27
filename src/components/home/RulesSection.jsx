import { ArrowRight, Award, ScrollText, ShieldAlert, ShieldCheck, Ticket, Trophy } from 'lucide-react';
import { useContent } from '../../content/ContentContext';
import { RAGGING_REPORT } from '../../data/rulesData';

const RULE_ICONS = {
  ticket: Ticket,
  trophy: Trophy,
  shield: ShieldCheck,
  award: Award,
};

export default function RulesSection({ onNavigateHomeSection }) {
  const { content } = useContent();
  const { participationSteps, generalRules } = content;

  return (
    <section id="rules" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Rules and guidelines</span>
            <h2 className="section-header__title">Before you participate</h2>
            <p className="section-header__sub">
              These rules apply to every department fest. Where an event has
              rules of its own, they are on the page of its fest.
            </p>
          </div>
        </div>

        <ol className="steps-row">
          {participationSteps.map((step, i) => (
            <li key={i} className="step-card">
              <span className="step-card__num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="rules-grid">
          {generalRules.map((group, groupIndex) => {
            const Icon = RULE_ICONS[group.icon] || ScrollText;
            return (
              <article key={group.id || groupIndex} className="rules-card">
                <h3 className="rules-card__title">
                  <Icon size={18} />
                  {group.title}
                </h3>
                <ul className="rules-card__list">
                  {(group.rules || []).filter((rule) => String(rule).trim()).map((rule, ruleIndex) => (
                    <li key={ruleIndex}>{rule}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="rules-note">
          <span>Looking for a specific competition&apos;s format and judging rules?</span>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => onNavigateHomeSection('departments')}
          >
            <span>Open a department fest</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <article className="ragging-card" aria-labelledby="ragging-title">
          <div>
            <h3 id="ragging-title" className="rules-card__title">
              <ShieldAlert size={18} aria-hidden="true" />
              No ragging
            </h3>
            <p>
              Ragging of any kind, in words, in action or online, is banned on
              the campus and at every event, and it is punishable by law. Anyone
              who rags is removed from the fest and reported to the college. If
              it happens to you or you see it, tell the nearest coordinator or
              report it to the Anti-Ragging Committee of ANITS.
            </p>
          </div>
          <a className="btn btn--crimson" href={RAGGING_REPORT} target="_blank" rel="noopener noreferrer">
            <ShieldAlert size={16} aria-hidden="true" />
            <span>Report ragging</span>
          </a>
        </article>
      </div>
    </section>
  );
}
