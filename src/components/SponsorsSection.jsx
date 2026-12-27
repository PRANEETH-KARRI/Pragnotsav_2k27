import { Award, Building2, Cpu, ShieldCheck } from 'lucide-react';
import TiltedCard from './TiltedCard';

const TIER_ICONS = {
  'Title Sponsor': Award,
  'Platinum Partner': Cpu,
  'Technology Partner': ShieldCheck,
  'Associate Partner': Building2,
  'Community Partner': Building2,
};

/* The sponsors of one department fest, on its own page */
export default function SponsorsSection({ dept }) {
  const { festName, sponsors } = dept;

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
                  {sponsor.logo ? (
                    <img
                      className="sponsor-card__logo"
                      src={sponsor.logo}
                      alt={`Logo of ${sponsor.name}`}
                      width="720"
                      height="480"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="sponsor-card__mark">
                      <Icon size={20} />
                      <span>{sponsor.code}</span>
                    </div>
                  )}
                  {sponsor.tier && <span className="sponsor-card__tier">{sponsor.tier}</span>}
                  <h3 className="sponsor-card__name">{sponsor.name}</h3>
                  {sponsor.role && <p className="sponsor-card__role">{sponsor.role}</p>}
                </TiltedCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
