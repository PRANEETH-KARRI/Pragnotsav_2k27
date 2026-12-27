import { useRef, useState } from 'react';
import { Award, Building2, Cpu, ShieldCheck } from 'lucide-react';

const TIER_ICONS = {
  'Title Sponsor': Award,
  'Platinum Partner': Cpu,
  'Technology Partner': ShieldCheck,
  'Associate Partner': Building2,
  'Community Partner': Building2,
};

const FILLS_THE_ROW = 5; // so many cards are wider than the page
const SECONDS_A_CARD = 4;

function SponsorCard({ sponsor, copy }) {
  const Icon = TIER_ICONS[sponsor.tier] || Award;
  return (
    <article
      className={`sponsor-card ${copy ? 'sponsor-card--copy' : ''}`}
      style={{ '--sponsor-accent': sponsor.accent }}
      aria-hidden={copy || undefined}
    >
      {sponsor.logo ? (
        <img
          className="sponsor-card__logo"
          src={sponsor.logo}
          alt={copy ? '' : `Logo of ${sponsor.name}`}
          width="720"
          height="480"
          fetchPriority="low"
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
    </article>
  );
}

/*
 * The sponsors pass by from left to right without end (sections.css). The row holds two equal
 * halves and starts again when the first has taken the place of the second. A finger or the mouse
 * holds it and moves it along. One or two sponsors stand still, and so do all with reduced motion.
 */
function SponsorsRow({ sponsors }) {
  const trackRef = useRef(null);
  const drag = useRef(null);
  const [held, setHeld] = useState(false);
  const moves = sponsors.length > 2;
  const half = moves ? Math.ceil(FILLS_THE_ROW / sponsors.length) : 1;

  const hold = (e) => {
    const animation = trackRef.current.getAnimations()[0];
    if (!animation || !e.isPrimary || e.button !== 0) return;
    drag.current = { x: e.clientX, from: animation.currentTime, animation };
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld(true);
  };

  const move = (e) => {
    if (!drag.current || !e.isPrimary) return;
    const { x, from, animation } = drag.current;
    const round = animation.effect.getTiming().duration;
    const at = from + ((e.clientX - x) / (trackRef.current.scrollWidth / 2)) * round;
    animation.currentTime = ((at % round) + round) % round;
  };

  const release = () => {
    drag.current = null;
    setHeld(false);
  };

  return (
    <div
      className={`sponsors-row ${moves ? 'sponsors-row--moves swipe-area' : ''} ${held ? 'is-held' : ''}`}
      onPointerDown={hold}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onDragStart={(e) => e.preventDefault()}
    >
      <div
        ref={trackRef}
        className="sponsors-row__track"
        style={{ '--round': `${half * sponsors.length * SECONDS_A_CARD}s` }}
      >
        {Array.from({ length: moves ? half * 2 : 1 }, (_, part) =>
          sponsors.map((sponsor) => (
            <SponsorCard key={`${part}-${sponsor.id}`} sponsor={sponsor} copy={part > 0} />
          ))
        )}
      </div>
    </div>
  );
}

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

        {sponsors.length > 0 && <SponsorsRow sponsors={sponsors} />}
      </div>
    </section>
  );
}
