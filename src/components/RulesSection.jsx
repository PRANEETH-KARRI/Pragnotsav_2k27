import { ArrowRight, Award, ScrollText, ShieldCheck, Ticket, Trophy } from 'lucide-react';
import { GENERAL_RULES, PARTICIPATION_STEPS } from '../data/rulesData';

const RULE_ICONS = {
  ticket: Ticket,
  trophy: Trophy,
  shield: ShieldCheck,
  award: Award,
};

export default function RulesSection({ onNavigateHomeSection }) {
  return (
    <section id="rules" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">
              <ScrollText size={14} />
              Rules &amp; Guidelines
            </span>
            <h2 className="section-header__title">Before You Participate</h2>
            <p className="section-header__sub">
              These rules apply to every department fest. Each competition also
              has its own rules on its fest page.
            </p>
          </div>
        </div>

        <ol className="steps-row">
          {PARTICIPATION_STEPS.map((step, i) => (
            <li key={step.title} className="step-card">
              <span className="step-card__num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="rules-grid">
          {GENERAL_RULES.map((group) => {
            const Icon = RULE_ICONS[group.icon] || ScrollText;
            return (
              <article key={group.id} className="rules-card">
                <h3 className="rules-card__title">
                  <Icon size={18} />
                  {group.title}
                </h3>
                <ul className="rules-card__list">
                  {group.rules.map((rule) => (
                    <li key={rule}>{rule}</li>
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
      </div>
    </section>
  );
}
