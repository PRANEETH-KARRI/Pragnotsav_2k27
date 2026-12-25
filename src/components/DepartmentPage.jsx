import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { BEFORE_FEST, earlyRounds, festSlot, NOT_FIXED, onlyEarly, tabsOf } from '../data/eventTimes';
import DeptLogoSlider from './DeptLogoSlider';
import { RoamingDoodle } from './DeptDoodle';
import PhotoGallery from './PhotoGallery';
import { InstagramIcon } from './SocialIcons';
import TiltedCard from './TiltedCard';

/* A headed group of names inside one of the two cards */
function People({ title, list }) {
  const named = (list || []).filter((person) => person.name);
  if (!named.length) return null;
  return (
    <>
      <span className="section-pill branch-people-pill">{title}</span>
      <div className="branch-faculty-list">
        {named.map((person) => (
          <div key={person.name} className="branch-faculty-chip">
            <strong>{person.name}</strong>
            <span>{person.role}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* The first tap shows the email inside the button, the next one opens a new mail to it */
function ContactDesk({ festName, email }) {
  const [shown, setShown] = useState(false);
  // Phones have a mail app; on a computer Gmail opens in the browser
  const phone = window.matchMedia('(pointer: coarse)').matches;
  const href = phone
    ? `mailto:${email}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

  return (
    <a
      href={href}
      target={phone ? undefined : '_blank'}
      rel="noopener noreferrer"
      className="btn btn--neon contact-desk"
      onClick={(e) => {
        if (shown) return;
        e.preventDefault();
        setShown(true);
      }}
    >
      <Mail size={16} />
      <span aria-live="polite">
        Contact {festName} Desk {shown && <span className="contact-desk__mail">({email})</span>}
      </span>
    </a>
  );
}

export default function DepartmentPage({
  dept,
  onBackHome,
  savedEvents,
  onToggleSaveEvent,
}) {
  const { content } = useContent();
  const { scheduleDays } = content;
  // Only days that have an event of this department
  const dayLabels = scheduleDays.map((day) => day.label);
  const onTab = (tab) => dept.events.filter((ev) => tabsOf(ev, dayLabels).includes(tab));
  const dayFilters = ['All Days', ...[BEFORE_FEST, ...dayLabels, NOT_FIXED].filter((tab) => onTab(tab).length)];
  const hasDays = dayFilters.length > 2;
  const pageRef = useRef(null);
  const [dayFilter, setDayFilter] = useState('All Days');
  const [expandedEventTitle, setExpandedEventTitle] = useState(
    dept.events[0]?.title || null
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.branch-hero__grid > *', {
          y: 12,
          opacity: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      });
    },
    { scope: pageRef, dependencies: [dept.id], revertOnUpdate: true }
  );

  const visibleEvents = dayFilter === 'All Days' ? dept.events : onTab(dayFilter);

  return (
    <main
      ref={pageRef}
      id="main-content"
      tabIndex={-1}
      className="branch-page"
      style={{
        '--dept-accent': dept.accent,
        '--dept-ink': dept.accentInk || '#050814',
      }}
    >
      {/* This department's doodle wanders around the page */}
      <RoamingDoodle key={dept.id} deptId={dept.id} accent={dept.accent} />

      {/* Top Breadcrumb Bar */}
      <div className="branch-topbar">
        <div className="container branch-topbar__inner">
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={onBackHome}
            data-flight="home"
          >
            <ArrowLeft size={15} />
            <span>Home</span>
          </button>
        </div>
      </div>

      {/* Dedicated Branch Hero */}
      <section className="branch-hero">
        <div className="branch-hero__logo-bg" aria-hidden="true">
          {dept.logo && <img src={dept.logo} alt="" />}
        </div>
        <div className="container branch-hero__grid">
          <div>
            <h1 className="branch-hero__title">{dept.festName}</h1>
            <p className="branch-hero__org">
              Organized by Department of {dept.deptName}
            </p>
            <p className="branch-hero__desc">{dept.shortDesc}</p>

            <div className="branch-meta-pills">
              <span className="branch-meta-pill">
                <MapPin size={15} />
                {dept.venue}
              </span>
              {dept.email && (
                <span className="branch-meta-pill">
                  <Mail size={15} />
                  {dept.email}
                </span>
              )}
              {dept.instagram && (
                <a
                  href={`https://www.instagram.com/${dept.instagram.replace(/^@/, '')}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="branch-meta-pill branch-meta-pill--link"
                  aria-label={`${dept.festName} Instagram (${dept.instagram})`}
                >
                  <InstagramIcon size={15} />
                  <span>{dept.instagram}</span>
                  <ArrowUpRight size={13} />
                </a>
              )}
              <span className="branch-meta-pill">
                <Trophy size={15} />
                Branch Prize Pool: {dept.totalPrize || 'to be announced'}
              </span>
            </div>

            <div className="branch-hero__actions">
              <ContactDesk key={dept.id} festName={dept.festName} email={dept.email || content.meta.email} />
            </div>
          </div>

          <TiltedCard className="branch-holo-panel">
            <DeptLogoSlider dept={dept} />
            <div className="branch-holo-panel__stats">
              <div>
                <strong>{dept.events.length || 'TBA'}</strong>
                <span>Events</span>
              </div>
              <div>
                <strong>{dept.totalPrize || 'TBA'}</strong>
                <span>Prize pool</span>
              </div>
              <div>
                <strong>{dept.deptCode}</strong>
                <span>Hosting wing</span>
              </div>
            </div>
            <p className="branch-holo-panel__note">
              HOD: {dept.hod.name}
            </p>
          </TiltedCard>
        </div>
      </section>

      {dept.poster && (
        <section className="branch-poster">
          <div className="container branch-poster__grid">
            <a
              href={dept.poster.src}
              target="_blank"
              rel="noopener noreferrer"
              className="branch-poster__picture"
              aria-label={`Open the ${dept.festName} poster in full size`}
            >
              <img
                src={dept.poster.src}
                width={dept.poster.width}
                height={dept.poster.height}
                alt={`${dept.festName} 2K27 poster, Department of ${dept.deptName}`}
                loading="lazy"
              />
            </a>
            <div>
              <p className="branch-poster__line">
                {dept.poster.line || 'The fest'} of the Department of {dept.deptName}, {content.meta.dates}.
              </p>
              {/* Every line of the note is a paragraph */}
              {(dept.registerNote || '').split('\n').filter(Boolean).map((text) => (
                <p key={text} className="branch-poster__line">{text}</p>
              ))}
              {(dept.registerUrl || dept.websiteUrl) && (
                <div className="branch-hero__actions">
                  {dept.registerUrl && (
                    <a href={dept.registerUrl} target="_blank" rel="noopener noreferrer" className="btn btn--neon">
                      <span>Register for {dept.festName}</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  {dept.websiteUrl && (
                    <a href={dept.websiteUrl} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
                      <span>{dept.festName} website</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Verified ANITS Department Faculty Leadership */}
      <section className="branch-faculty-section">
        <div className="container">
          <div className="branch-faculty-grid">
            <div className="branch-hod-card">
              <div className="branch-hod-card__head">
                <span className="section-pill">Head of department</span>
              </div>
              <h3>{dept.hod.name}</h3>
              <p className="branch-hod-card__role">{dept.hod.role}</p>
              <div className="branch-hod-card__meta">
                <span>
                  <Award size={14} />
                  {dept.hod.qualification}
                </span>
                <span>
                  <Clock size={14} />
                  {dept.hod.experience} Experience
                </span>
              </div>
              <People title="Faculty coordinators" list={dept.facultyCoordinators} />
            </div>

            <div className="branch-faculty-panel">
              <span className="section-pill">Department faculty</span>
              <p className="branch-faculty-sub">
                Senior faculty members mentoring students in the Department of{' '}
                {dept.deptName}, as listed on the official ANITS website.
              </p>
              <div className="branch-faculty-list">
                {dept.facultyMembers.filter((member) => member.name).map((member) => (
                  <div key={member.name} className="branch-faculty-chip">
                    <strong>{member.name}</strong>
                    <span>{member.role}</span>
                  </div>
                ))}
              </div>

              <People title="Student coordinators" list={dept.studentCoordinators} />
            </div>
          </div>
        </div>
      </section>

      {/* Department Photo Gallery */}
      <section className="section branch-gallery">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-pill">{dept.festName} gallery</span>
              <h2 className="section-header__title">Moments from {dept.festName}</h2>
            </div>
          </div>
          <PhotoGallery
            photos={content.deptGalleries?.[dept.id] || []}
            label={dept.festName}
          />
        </div>
      </section>

      {/* Interactive Branch Events Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-pill">Event directory</span>
              <h2 className="section-header__title">
                {dept.festName} events and rules
              </h2>
              <p className="section-header__sub">
                {!dept.events.length && `The events of ${dept.festName} will be announced here.`}
                {dept.events.length > 0 &&
                  `${dept.festName} has ${dept.events.length} events. ${
                    hasDays ? 'Choose a day, open an event to read its format and rules, or save it to your planner.' : 'Save them to your planner.'
                  } Whatever is not fixed yet will be announced here.`}
              </p>
            </div>

            {hasDays && (
              <div className="schedule-tabs" role="tablist" aria-label="Filter branch events by day">
                {dayFilters.map((day) => (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={dayFilter === day}
                    className={`pill-btn ${dayFilter === day ? 'is-active' : ''}`}
                    onClick={() => setDayFilter(day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="branch-events-grid">
            {visibleEvents.map((ev) => {
              const eventKey = `${dept.id}::${ev.title}`;
              const isSaved = savedEvents.some((item) => item.key === eventKey);
              const early = earlyRounds(ev);
              // An event with one date before the fest reads like any other, without rounds
              const single = onlyEarly(ev) && early.length === 1 ? early[0] : null;
              const rounds = single ? [] : [...early];
              if (rounds.length && !onlyEarly(ev)) rounds.push({ name: 'Final round', when: festSlot(ev) });
              const venue = single?.venue || ev.venue;
              const hasRules = Boolean(ev.format || ev.rules.length);
              const isExpanded = hasRules && expandedEventTitle === ev.title;

              return (
                <article
                  key={ev.title}
                  className={`branch-event-card ${isExpanded ? 'is-expanded' : ''}`}
                >
                  <div className="branch-event-card__header">
                    <div>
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
                        {ev.fee && (
                          <span>
                            <Ticket size={13} /> Entry: {ev.fee}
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
                    </div>

                    <div className="branch-event-card__right">
                      {ev.prize && (
                        <span className="event-prize">
                          <Trophy size={15} />
                          {ev.prize}
                        </span>
                      )}
                      <div className="branch-event-card__btns">
                        <button
                          type="button"
                          className={`btn btn--sm ${
                            isSaved ? 'btn--neon' : 'btn--outline'
                          }`}
                          onClick={() =>
                            onToggleSaveEvent({ key: eventKey, title: ev.title, deptCode: dept.deptCode })
                          }
                        >
                          {isSaved ? (
                            <BookmarkCheck size={14} />
                          ) : (
                            <Bookmark size={14} />
                          )}
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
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

                        {hasRules && (
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedEventTitle(isExpanded ? null : ev.title)
                            }
                          >
                            <span>{isExpanded ? 'Hide' : ev.rules.length ? 'Rules & Format' : 'Format'}</span>
                            <ChevronDown
                              size={14}
                              className={`chevron-icon ${isExpanded ? 'is-open' : ''}`}
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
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
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
