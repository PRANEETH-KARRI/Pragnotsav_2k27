import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Trophy,
  Users,
} from 'lucide-react';
import { useContent } from '../content/ContentContext';
import DeptEmblem from './DeptEmblem';
import { RoamingDoodle } from './DeptDoodle';
import PhotoGallery from './PhotoGallery';
import { InstagramIcon } from './SocialIcons';
import TiltedCard from './TiltedCard';

export default function DepartmentPage({
  dept,
  onBackHome,
  onSelectDept,
  savedEvents,
  onToggleSaveEvent,
}) {
  const { content } = useContent();
  const { departments, scheduleDays } = content;
  const dayFilters = ['All Days', ...scheduleDays.map((day) => day.label)];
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

  const visibleEvents =
    dayFilter === 'All Days'
      ? dept.events
      : dept.events.filter((ev) => ev.day === dayFilter);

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
          >
            <ArrowLeft size={15} />
            <span>Home</span>
          </button>

          <div className="branch-switcher" role="navigation" aria-label="Switch Department Fest">
            {departments.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`branch-chip ${item.id === dept.id ? 'is-active' : ''}`}
                style={{ '--chip-accent': item.accent }}
                onClick={() => {
                  setDayFilter('All Days');
                  setExpandedEventTitle(item.events[0]?.title || null);
                  onSelectDept(item.id);
                }}
              >
                {item.deptCode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dedicated Branch Hero */}
      <section className="branch-hero">
        <div className="branch-hero__logo-bg" aria-hidden="true">
          {dept.logo && <img src={dept.logo} alt="" />}
        </div>
        <div className="container branch-hero__grid">
          <div>
            <div className="branch-badge-row">
              <span className="dept-cell__badge">Department of {dept.deptCode}</span>
              <span className="branch-dates-chip">{content.meta.dates}</span>
            </div>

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
              <span className="branch-meta-pill">
                <Mail size={15} />
                {dept.email}
              </span>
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
                Branch Prize Pool: {dept.totalPrize}
              </span>
            </div>

            <div className="branch-hero__actions">
              <a href={`mailto:${dept.email}`} className="btn btn--neon">
                <Mail size={16} />
                <span>Contact {dept.festName} Desk</span>
              </a>
              <button
                type="button"
                className="btn btn--outline"
                onClick={onBackHome}
              >
                <span>Return to Pragnotsav Home</span>
              </button>
            </div>
          </div>

          <TiltedCard className="branch-holo-panel">
            <div className="branch-holo-panel__ring" aria-hidden="true" />
            <div
              className={`branch-holo-panel__emblem ${
                dept.logo ? 'has-logo' : ''
              }`}
            >
              <DeptEmblem dept={dept} />
            </div>
            <div className="branch-holo-panel__stats">
              <div>
                <strong>{dept.events.length}</strong>
                <span>Competitions</span>
              </div>
              <div>
                <strong>{dept.totalPrize}</strong>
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

      {/* Verified ANITS Department Faculty Leadership */}
      <section className="branch-faculty-section">
        <div className="container">
          <div className="branch-faculty-grid">
            <div className="branch-hod-card">
              <div className="branch-hod-card__head">
                <span className="section-pill">Head of department</span>
                <a
                  href={dept.deptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline btn--sm"
                >
                  <span>Official ANITS Page</span>
                  <ArrowUpRight size={14} />
                </a>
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
            </div>

            <div className="branch-faculty-panel">
              <span className="section-pill">Department faculty</span>
              <p className="branch-faculty-sub">
                Senior faculty members mentoring students in the Department of{' '}
                {dept.deptName}, as listed on the official ANITS website.
              </p>
              <div className="branch-faculty-list">
                {dept.facultyMembers.map((member) => (
                  <div key={member.name} className="branch-faculty-chip">
                    <strong>{member.name}</strong>
                    <span>{member.role}</span>
                  </div>
                ))}
              </div>

              <span className="section-pill branch-student-pill">
                Student coordinators
              </span>
              <div className="branch-faculty-list">
                {(dept.studentCoordinators || []).map((coordinator) => (
                  <div key={coordinator.name} className="branch-faculty-chip">
                    <strong>{coordinator.name}</strong>
                    <span>{coordinator.role}</span>
                  </div>
                ))}
              </div>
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
                {dept.festName} competitions and rules
              </h2>
              <p className="section-header__sub">
                Filter by festival day, expand any competition card to inspect
                rules and format, or save events to your personal planner.
              </p>
            </div>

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
          </div>

          <div className="branch-events-grid">
            {visibleEvents.map((ev) => {
              const eventKey = `${dept.id}::${ev.title}`;
              const isSaved = savedEvents.some((item) => item.key === eventKey);
              const isExpanded = expandedEventTitle === ev.title;

              return (
                <article
                  key={ev.title}
                  className={`branch-event-card ${isExpanded ? 'is-expanded' : ''}`}
                >
                  <div className="branch-event-card__header">
                    <div>
                      <div className="branch-event-tags">
                        <span className="event-tag">{ev.type}</span>
                        <span className="branch-day-tag">{ev.day}</span>
                      </div>
                      <h3>{ev.title}</h3>
                      <div className="modal-event-meta">
                        <span>
                          <Users size={13} /> {ev.teamSize}
                        </span>
                        <span>
                          <Clock size={13} /> {ev.slot}
                        </span>
                      </div>
                    </div>

                    <div className="branch-event-card__right">
                      <span className="modal-event-prize">
                        <Trophy size={15} />
                        {ev.prize}
                      </span>
                      <div className="branch-event-card__btns">
                        <button
                          type="button"
                          className={`btn btn--sm ${
                            isSaved ? 'btn--neon' : 'btn--outline'
                          }`}
                          onClick={() =>
                            onToggleSaveEvent({
                              key: eventKey,
                              deptCode: dept.deptCode,
                              festName: dept.festName,
                              venue: dept.venue,
                              accent: dept.accent,
                              ...ev,
                            })
                          }
                        >
                          {isSaved ? (
                            <BookmarkCheck size={14} />
                          ) : (
                            <Bookmark size={14} />
                          )}
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedEventTitle(isExpanded ? null : ev.title)
                          }
                        >
                          <span>{isExpanded ? 'Hide Rules' : 'Rules & Format'}</span>
                          <ChevronDown
                            size={14}
                            className={`chevron-icon ${isExpanded ? 'is-open' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="branch-event-details">
                      <div className="branch-event-format">
                        <strong>Competition Format:</strong> {ev.format}
                      </div>
                      <ul className="branch-rules-list">
                        {ev.rules.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Bottom Next/Explore Other Branches Strip */}
          <div className="branch-explore-footer">
            <div>
              <strong>Explore Other Departmental Fests</strong>
              <span>Jump directly to another ANITS department page</span>
            </div>
            <div className="branch-next-links">
              {departments.filter((d) => d.id !== dept.id)
                .slice(0, 4)
                .map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      setDayFilter('All Days');
                      setExpandedEventTitle(other.events[0]?.title || null);
                      onSelectDept(other.id);
                    }}
                  >
                    <span>
                      {other.deptCode} - {other.festName}
                    </span>
                    <ArrowRight size={13} />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
