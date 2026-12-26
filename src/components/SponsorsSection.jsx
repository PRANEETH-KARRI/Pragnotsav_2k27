import { Award, Building2, Cpu, ShieldCheck } from 'lucide-react';
import ContactDesk from './ContactDesk';
import TiltedCard from './TiltedCard';

const TIER_ICONS = {
  'Title Sponsor': Award,
  'Platinum Partner': Cpu,
  'Technology Partner': ShieldCheck,
  'Associate Partner': Building2,
  'Community Partner': Building2,
};

/* The sponsors of one department fest, on its own page */
export default function SponsorsSection({ dept, email }) {
  const { festName, deptName, sponsors } = dept;

  return (
    <section className="section branch-sponsors">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">{festName} sponsors</span>
            <h2 className="section-header__title">Sponsors and partners</h2>
            <p className="section-header__sub">
              {sponsors.length
                ? `The partners who support ${festName} and its competitions.`
                : `The sponsors and partners of ${festName} are to be announced.`}
            </p>
          </div>
        </div>

        {sponsors.length > 0 && (
          <div className="sponsors-grid">
            {sponsors.map((sponsor) => {
              const Icon = TIER_ICONS[sponsor.tier] || Award;
              return (
                <TiltedCard
                  key={sponsor.id}
                  className="sponsor-card"
                  style={{ '--sponsor-accent': sponsor.accent }}
                >
                  <div className="sponsor-card__top">
                    <div className="sponsor-card__mark">
                      <Icon size={20} />
                      <span>{sponsor.code}</span>
                    </div>
                    <span className="sponsor-card__tier">{sponsor.tier}</span>
                  </div>
                  <h3 className="sponsor-card__name">{sponsor.name}</h3>
                  <p className="sponsor-card__role">{sponsor.role}</p>
                </TiltedCard>
              );
            })}
          </div>
        )}

        <div className="become-sponsor-banner">
          <div className="become-sponsor-banner__copy">
            <h3>Become a sponsor of {festName}</h3>
            <p className="become-sponsor-banner__desc">
              Partner with the Department of {deptName} to support its students and the competitions of its fest.
            </p>
          </div>
          <ContactDesk label="Become a Sponsor" email={email} subject={`Sponsorship of ${festName} 2K27`} />
        </div>
      </div>
    </section>
  );
}
