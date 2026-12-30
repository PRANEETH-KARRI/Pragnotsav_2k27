import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock,
  MapPin,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { earlyRounds, festSlot, LAUNCH, onlyEarly } from '../../data/eventTimes';

/* 'INR 50 for 1, INR 80 for 2' as a column for each team size; null for a fee that is one text */
function feeColumns(fee) {
  const [, list, per = ''] = fee.match(/^(.*?)(?:, (per \w+))?$/);
  const parts = list.split(/, (?=INR )/).map((part) => part.match(/^(INR [\d,]+) for (?:a )?(.+)$/));
  if (parts.length < 2 || parts.includes(null)) return null;
  return parts.map(([, amount, who]) => ({
    who: who === '1' ? 'Individual' : /^\d+( or \d+)?$/.test(who) ? `${who} members` : who[0].toUpperCase() + who.slice(1),
    amount: `${amount} ${per}`.trim(),
  }));
}

/* An event of a fest: what, when, where and how much; its format, rules and coordinators once open */
export default function EventCard({ ev, saved, onToggleSave, open, onToggleOpen }) {
  const early = earlyRounds(ev);
  // An event with one date before the fest reads like any other, without rounds
  const single = onlyEarly(ev) && early.length === 1 ? early[0] : null;
  const rounds = single ? [] : [...early];
  if (rounds.length && !onlyEarly(ev)) rounds.push({ name: 'Final round', when: festSlot(ev) });
  const venue = single?.venue || ev.venue;
  // A flash mob is only an event: it asks no fee, gives no prize and names people only when they are known
  const launch = ev.type === LAUNCH;
  const fee = launch ? '' : ev.fee || '';
  const fees = feeColumns(fee);
  const people = [
    ['Student coordinators', ev.studentCoordinators],
    ['Faculty coordinators', ev.facultyCoordinators],
  ].filter(([, names]) => names || !launch);

  return (
    <article className={`branch-event-card ${open ? 'is-expanded' : ''}`}>
      <div className="branch-event-card__header">
        {ev.banner && (
          <a
            href={`/assets/events/${ev.banner.file}.webp`}
            target="_blank"
            rel="noopener noreferrer"
            className={`branch-event-card__banner ${ev.banner.height > ev.banner.width ? 'is-tall' : ''}`}
            aria-label={`Open the ${ev.title} poster in full size`}
          >
            <img
              src={`/assets/events/${ev.banner.file}-small.webp`}
              width={ev.banner.width}
              height={ev.banner.height}
              alt={`${ev.title} poster`}
              loading="lazy"
              decoding="async"
            />
          </a>
        )}
        <div className="branch-event-card__info">
          <div className="branch-event-tags">
            {ev.type && <span className="event-tag">{ev.type}</span>}
            {ev.day && <span className="branch-day-tag">{ev.day}</span>}
          </div>
          <h3>{ev.title}</h3>
          <div className="event-meta">
            {ev.teamSize && (
              <span>
                <Users size={13} /> {ev.teamSize}
              </span>
            )}
            {!rounds.length && (
              <span>
                <Clock size={13} /> {single ? single.when : festSlot(ev)}
              </span>
            )}
            {venue && (
              <span>
                <MapPin size={13} /> {venue}
              </span>
            )}
            {fee && !fees && (
              <span>
                <Ticket size={13} /> Entry: {fee}
              </span>
            )}
          </div>
          {rounds.length > 0 && (
            <div className="event-rounds">
              {rounds.map((round) => (
                <div key={`${round.name} ${round.when}`} className="event-meta">
                  <span className="event-tag event-tag--stage">{round.name}</span>
                  <span>
                    <Clock size={13} /> {round.when}
                  </span>
                  {round.venue && (
                    <span>
                      <MapPin size={13} /> {round.venue}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          {fees && (
            <>
              <div className="event-meta event-fees__title">
                <span>
                  <Ticket size={13} /> Entry fee
                </span>
              </div>
              <dl className="event-fees">
                {fees.map(({ who, amount }) => (
                  <div key={who}>
                    <dt>{who}</dt>
                    <dd>{amount}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>

        <div className="branch-event-card__right">
          {!launch && (
            <span className="event-prize">
              <Trophy size={15} />
              {ev.prize || 'Prize to be announced'}
            </span>
          )}
          <div className="branch-event-card__btns">
            <button
              type="button"
              className={`btn btn--sm ${saved ? 'btn--neon' : 'btn--outline'}`}
              onClick={onToggleSave}
            >
              {saved ? (
                <BookmarkCheck size={14} />
              ) : (
                <Bookmark size={14} />
              )}
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>

            {ev.registerUrl && (
              <a
                href={ev.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline btn--sm"
                aria-label={`Register for ${ev.title}`}
              >
                <span>Register</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}

            {ev.websiteUrl && (
              <a
                href={ev.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline btn--sm"
                aria-label={`Open the ${ev.title} website`}
              >
                <span>Website</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              className="btn btn--outline btn--sm"
              aria-expanded={open}
              onClick={onToggleOpen}
            >
              <span>{open ? 'Hide' : 'Details'}</span>
              <ChevronDown
                size={14}
                className={`chevron-icon ${open ? 'is-open' : ''}`}
              />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="branch-event-details">
          {ev.format && (
            <div className="branch-event-format">
              <strong>Format:</strong> {ev.format}
            </div>
          )}
          {ev.rules.length > 0 && (
            <ul className="branch-rules-list">
              {ev.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          )}
          {people.length > 0 && (
            <dl className="branch-event-people">
              {people.map(([title, names]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{names || 'To be announced'}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </article>
  );
}
