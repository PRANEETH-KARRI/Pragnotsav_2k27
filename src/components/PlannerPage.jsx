import { ArrowLeft, ArrowRight, Bookmark, Clock, MapPin, Trash2, Users } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import {
  BEFORE_FEST,
  earlyRounds,
  festSlot,
  festTime,
  onlyEarly,
  roundsNote,
  tabsOf,
  venueOf,
} from '../data/eventTimes';

/*
 * The visitor's saved events, a page of its own, kept in this browser. Only which events are saved
 * is remembered: days, times and venues are always the ones the site shows now.
 */
export default function PlannerPage({ savedEvents, onRemoveEvent, onClearAll, onBackHome, onOpenBranchPage, onOpenSchedule }) {
  const { meta, departments, scheduleDays } = useContent().content;

  const early = { id: 'early', title: BEFORE_FEST, rows: [] };
  const days = scheduleDays.map((day) => ({ id: day.id, title: `${day.label}, ${day.date}`, label: day.label, rows: [] }));
  const later = { id: 'later', title: 'Day to be announced', rows: [] };
  const gone = { id: 'gone', title: 'No longer in the programme', rows: [] };

  savedEvents.forEach((saved) => {
    const [deptId, ...rest] = saved.key.split('::');
    const dept = departments.find((item) => item.id === deptId);
    const ev = dept?.events.find((item) => item.title === rest.join('::'));
    if (!ev) {
      gone.rows.push({ saved, id: saved.key, title: saved.title, deptCode: saved.deptCode });
      return;
    }
    const row = { saved, dept, title: ev.title, deptCode: dept.deptCode, teamSize: ev.teamSize };
    const rounds = earlyRounds(ev);
    rounds.forEach((round, index) =>
      early.rows.push({ ...row, id: `${saved.key}::${index}`, stage: round.name, when: round.when, venue: round.venue || venueOf(ev, dept), order: round.order })
    );
    if (onlyEarly(ev)) return;
    const tabs = tabsOf(ev, days.map((day) => day.label));
    const on = days.filter((day) => tabs.includes(day.label));
    (on.length ? on : [later]).forEach((day) =>
      day.rows.push({
        ...row,
        id: saved.key,
        stage: rounds.length > 0 && 'Final round',
        when: festSlot(ev),
        venue: venueOf(ev, dept),
        order: festTime(ev).order,
      })
    );
  });

  const groups = [early, ...days, later, gone].filter((group) => group.rows.length);
  groups.forEach((group) => group.rows.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)));

  return (
    <main id="main-content" className="branch-page section" tabIndex={-1}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">
              {savedEvents.length} {savedEvents.length === 1 ? 'event' : 'events'} saved
            </span>
            <h1 className="section-header__title">My Fest Planner</h1>
            <p className="section-header__sub">
              Save events from any of the {departments.length} department fests and see them here in the order they
              take place. {roundsNote(meta.dates)}
            </p>
          </div>
          <button type="button" className="btn btn--outline btn--sm" onClick={onBackHome}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Home</span>
          </button>
        </div>

        {groups.length === 0 ? (
          <div className="planner-empty">
            <Bookmark size={28} aria-hidden="true" />
            <p>No events saved yet. Press Save beside an event in the schedule or on a department page.</p>
            <button type="button" className="btn btn--neon btn--sm" onClick={onOpenSchedule}>
              <span>Open the schedule</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.id} className="planner-day" aria-labelledby={`planner-${group.id}`}>
              <h2 id={`planner-${group.id}`} className="planner-day__title">{group.title}</h2>
              <div className="planner-list">
                {group.rows.map((row) => (
                  <article key={row.id} className="planner-item" style={{ '--item-accent': row.dept?.accent }}>
                    <div>
                      <h3>{row.title}</h3>
                      <div className="event-meta">
                        <span className="event-tag">{row.deptCode}</span>
                        {row.stage && <span className="event-tag event-tag--stage">{row.stage}</span>}
                        {row.when && (
                          <span>
                            <Clock size={13} aria-hidden="true" /> {row.when}
                          </span>
                        )}
                        {row.venue && (
                          <span>
                            <MapPin size={13} aria-hidden="true" /> {row.venue}
                          </span>
                        )}
                        {row.teamSize && (
                          <span>
                            <Users size={13} aria-hidden="true" /> {row.teamSize}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="planner-item__actions">
                      {row.dept && (
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => onOpenBranchPage(row.dept.id)}
                          aria-label={`Open the ${row.dept.festName} page`}
                        >
                          <span>{row.dept.festName}</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => onRemoveEvent(row.saved.key)}
                        aria-label={`Remove ${row.title}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}

        {groups.length > 0 && (
          <div className="planner-foot">
            <p>Your planner is kept in this browser on this device.</p>
            <button
              type="button"
              className="btn btn--crimson btn--sm"
              onClick={() => {
                if (window.confirm('Remove all saved events from your planner?')) onClearAll();
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear planner</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
