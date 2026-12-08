import { useMemo, useState } from 'react';
import { ArrowUpRight, Award, Building2, Cpu, Handshake, ShieldCheck } from 'lucide-react';
import { FEST_META, SPONSORS } from '../data/festData';
import TiltedCard from './TiltedCard';

const SPONSOR_TIERS = ['All Partners', 'Title & Platinum', 'Technology & Community'];

const TIER_ICONS = {
  'Title Sponsor': Award,
  'Platinum Partner': Cpu,
  'Technology Partner': ShieldCheck,
  'Associate Partner': Building2,
  'Community Partner': Building2,
};

export default function SponsorsSection() {
  const [activeTier, setActiveTier] = useState('All Partners');

  const visibleSponsors = useMemo(() => {
    if (activeTier === 'All Partners') return SPONSORS;
    if (activeTier === 'Title & Platinum') {
      return SPONSORS.filter(
        (s) => s.tier === 'Title Sponsor' || s.tier === 'Platinum Partner'
      );
    }
    return SPONSORS.filter(
      (s) => s.tier !== 'Title Sponsor' && s.tier !== 'Platinum Partner'
    );
  }, [activeTier]);

  return (
    <section id="sponsors" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Symposium Patrons</span>
            <h2 className="section-header__title">Sponsors &amp; Partners</h2>
            <p className="section-header__sub">
              Industry partners and institutional guilds powering Pragnotsav 2K27
              competitions, hardware arenas, and Silver Jubilee awards.
            </p>
          </div>

          <div className="schedule-tabs" role="tablist" aria-label="Sponsor Tiers">
            {SPONSOR_TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                role="tab"
                aria-selected={activeTier === tier}
                className={`pill-btn ${activeTier === tier ? 'is-active' : ''}`}
                onClick={() => setActiveTier(tier)}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="sponsors-grid">
          {visibleSponsors.map((sponsor) => {
            const Icon = TIER_ICONS[sponsor.tier] || Award;
            return (
              <TiltedCard
                key={sponsor.id}
                className="sponsor-card"
                style={{ '--sponsor-accent': sponsor.accent }}
                maxTilt={6}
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

        <div className="become-sponsor-banner">
          <div className="become-sponsor-banner__copy">
            <span className="section-pill">
              <Handshake size={14} />
              Partnership Opportunities
            </span>
            <h3>Become a Pragnotsav 2K27 Sponsor</h3>
            <p className="become-sponsor-banner__desc">
              Partner with {FEST_META.institution} across Title, Platinum, and Track Sponsorship tiers to mentor student innovators, showcase developer platforms, and power India-wide engineering competitions.
            </p>
          </div>
          <a
            href={`mailto:${FEST_META.email}?subject=Sponsorship%20Inquiry%20-%20Pragnotsav%202K27`}
            className="btn btn--fest-cta"
          >
            <span>Become a Sponsor</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
