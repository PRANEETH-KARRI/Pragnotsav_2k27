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
  GraduationCap,
  Images,
  Layers,
  Mail,
  MapPin,
  Trophy,
  Users,
} from 'lucide-react';
import { DEPARTMENT_FESTS } from '../data/festData';
import { DEPT_GALLERIES } from '../data/galleryData';
import DeptEmblem from './DeptEmblem';
import { RoamingDoodle } from './DeptDoodle';
import PhotoGallery from './PhotoGallery';
import TiltedCard from './TiltedCard';

const DAY_FILTERS = ['All Days', 'Day 01', 'Day 02', 'Day 03'];

export default function DepartmentPage({
  dept,
  onBackHome,
  onSelectDept,
  savedEvents,
  onToggleSaveEvent,
}) {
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
          y: 22,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.from('.branch-event-card', {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          delay: 0.12,
          ease: 'power2.out',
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
      className="branch-page"
      style={{ '--dept-accent': dept.accent }}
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
            <span>All 9 Branches</span>
          </button>

          <div className="branch-switcher" role="navigation" aria-label="Switch Department Fest">
            {DEPARTMENT_FESTS.map((item) => (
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
        <div className="container branch-hero__grid">
          <div>
            <div className="branch-badge-row">
              <span className="dept-cell__badge">Department of {dept.deptCode}</span>
              <span className="branch-dates-chip">January 7 - 9, 2027</span>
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

          <TiltedCard className="branch-holo-panel" maxTilt={8}>
            <div className="branch-holo-panel__ring" aria-hidden="true" />
            <div className="branch-holo-panel__emblem">
              <DeptEmblem dept={dept} />
            </div>
            <div className="branch-holo-panel__stats">
              <div>
                <strong>{dept.events.length}</strong>
                <span>Competitions</span>
              </div>
              <div>
                <strong>{dept.totalPrize}</strong>
                <span>Prize Pool</span>
              </div>
              <div>
                <strong>{dept.deptCode}</strong>
                <span>Hosting Wing</span>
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
                <span className="section-pill">
                  <GraduationCap size={14} />
                  Head of Department
                </span>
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
              <span className="section-pill">
                <Users size={14} />
                Department Faculty Leadership
              </span>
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
            </div>
          </div>
        </div>
      </section>

      {/* Department Photo Gallery */}
      <section className="section branch-gallery">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-pill">
                <Images size={14} />
                {dept.festName} Gallery
              </span>
              <h2 className="section-header__title">Moments from {dept.festName}</h2>
            </div>
          </div>
          <PhotoGallery
            photos={DEPT_GALLERIES[dept.id] || []}
            placeholderCount={4}
            label={`${dept.festName} gallery`}
          />
        </div>
      </section>

      {/* Interactive Branch Events Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-pill">
                <Layers size={14} />
                Interactive Event Directory
              </span>
              <h2 className="section-header__title">
                {dept.festName} Competitions &amp; Rules
              </h2>
              <p className="section-header__sub">
                Filter by festival day, expand any competition card to inspect
                rules and format, or save events to your personal planner.
              </p>
            </div>

            <div className="schedule-tabs" role="tablist" aria-label="Filter branch events by day">
              {DAY_FILTERS.map((day) => (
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
              {DEPARTMENT_FESTS.filter((d) => d.id !== dept.id)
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
