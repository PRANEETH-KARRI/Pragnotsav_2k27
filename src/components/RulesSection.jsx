import { ArrowRight, Award, ScrollText, ShieldCheck, Ticket, Trophy } from 'lucide-react';
import { useContent } from '../content/ContentContext';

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
              These rules apply to every department fest. Each competition also
              has its own rules on its fest page.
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
      </div>
    </section>
  );
}
