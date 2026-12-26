import { useCallback, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  MapPin,
  Trophy,
  Users,
} from 'lucide-react';
import { useContent } from '../content/ContentContext';
import {
  BEFORE_FEST,
  countEvents,
  earlyItem,
  earlyNote,
  earlyRounds,
  festTime,
  NOT_FIXED,
  onlyEarly,
  tabsOf,
  venueOf,
} from '../data/eventTimes';

// The tabs for rounds before the fest, and for events whose day is not fixed yet
const EARLY = 'early';
const LATER = 'later';

// An event with two rounds before the fest is still one event
const eventsIn = (entries) => new Set(entries.map((entry) => entry.saveKey || entry.id)).size;
const inWords = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export default function TimelineSection({
  savedEvents,
  onToggleSaveEvent,
  onOpenBranchPage,
}) {
  const { content } = useContent();
  const { meta, departments, scheduleDays, beforeFest } = content;
  const [selectedDay, setSelectedDay] = useState(
    () => scheduleDays[0]?.id || 'day1'
  );
  const [selectedBranch, setSelectedBranch] = useState('All Events');

  const branchFilters = useMemo(
    () => [
      'All Events',
      'Ceremonial & General',
      ...departments.map((d) => d.deptCode),
    ],
    [departments]
  );

  const fullTimelineByDay = useMemo(() => {
    const days = scheduleDays.map((day) => ({ ...day, entries: [] }));
    const early = { id: EARLY, label: BEFORE_FEST, entries: [] };
    const later = { id: LATER, label: NOT_FIXED, entries: [] };

    // What the college itself holds, before the fest and on its days
    const addGeneral = (day, item, time, order) =>
      day.entries.push({
        id: `general::${day.id}::${item.time}::${item.title}`,
        time,
        sortMinutes: order,
        title: item.title,
        venue: item.venue || 'Venue to be announced',
        category: item.track,
        deptId: null,
        deptCode: 'ANITS',
        festName: item.track,
        accent: '#22D3EE',
        isDepartmentEvent: false,
      });

    beforeFest.forEach((item) => {
      const { when, order } = earlyItem(item);
      addGeneral(early, item, when, order);
    });
    days.forEach((day) => {
      (day.items || []).forEach((item) => {
        const { time, order } = festTime({ day: day.label, slot: item.time });
        addGeneral(day, item, time, order);
      });
    });

    departments.forEach((dept) => {
      dept.events.forEach((ev) => {
        const { time, order } = festTime(ev);
        const saveKey = `${dept.id}::${ev.title}`;
        const rounds = earlyRounds(ev);
        const entry = {
          saveKey,
          title: ev.title,
          category: ev.type,
          teamSize: ev.teamSize,
          prize: ev.prize,
          deptId: dept.id,
          deptCode: dept.deptCode,
          festName: dept.festName,
          accent: dept.accent,
          isDepartmentEvent: true,
        };

        rounds.forEach((round, index) =>
          early.entries.push({
            ...entry,
            id: `${saveKey}::${index}`,
            time: round.when,
            sortMinutes: round.order,
            venue: round.venue || venueOf(ev, dept),
            stage: round.name,
          })
        );
        if (onlyEarly(ev)) return;
        const tabs = tabsOf(ev, days.map((day) => day.label));
        [...days, later].filter((day) => tabs.includes(day.label)).forEach((day) =>
          day.entries.push({
            ...entry,
            id: saveKey,
            time,
            sortMinutes: order,
            venue: venueOf(ev, dept),
            stage: rounds.length > 0 && 'Final round',
          })
        );
      });
    });

    if (early.entries.length) days.unshift(early);
    if (later.entries.length) days.push(later);

    days.forEach((day) => {
      day.entries.sort(
        (a, b) =>
          a.sortMinutes - b.sortMinutes || a.time.localeCompare(b.time) || a.deptCode.localeCompare(b.deptCode)
      );
    });

    return days;
  }, [departments, scheduleDays, beforeFest]);

  const matchesBranch = useCallback(
    (entry, branch = selectedBranch) => {
      if (branch === 'All Events') return true;
      if (branch === 'Ceremonial & General') return !entry.isDepartmentEvent;
      return entry.deptCode === branch;
    },
    [selectedBranch]
  );

  // Choosing a department with nothing on the open day goes to the first tab where it has something
  const chooseBranch = (branch) => {
    setSelectedBranch(branch);
    const has = (day) => day.entries.some((entry) => matchesBranch(entry, branch));
    if (has(activeDay)) return;
    const next = fullTimelineByDay.find(has);
    if (next) setSelectedDay(next.id);
  };

  const dayTabs = useMemo(
    () =>
      fullTimelineByDay.map((day) => ({
        id: day.id,
        label: day.label,
        when: day.date
          ? `${new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' })}, ${day.date.replace(', 2027', '')}`
          : day.id === EARLY ? 'Events and early rounds' : 'Day not fixed yet',
        count: eventsIn(day.entries.filter((entry) => matchesBranch(entry))),
      })),
    [fullTimelineByDay, matchesBranch]
  );

  const activeDay = fullTimelineByDay.find((d) => d.id === selectedDay) || fullTimelineByDay.find((d) => d.id !== EARLY);

  // Group the selected day's events by start time so each slot is shown once
  const slots = useMemo(() => {
    const groups = [];
    activeDay.entries.filter((entry) => matchesBranch(entry)).forEach((entry) => {
      const last = groups[groups.length - 1];
      if (last && last.time === entry.time) {
        last.entries.push(entry);
      } else {
        groups.push({ time: entry.time, entries: [entry] });
      }
    });
    return groups;
  }, [activeDay, matchesBranch]);

  const visibleCount = eventsIn(slots.flatMap((slot) => slot.entries));

  // The whole programme, each event counted once however many days or rounds it has
  const eventTotal = countEvents(departments);
  const ceremonyTotal = scheduleDays.reduce((sum, day) => sum + (day.items || []).length, beforeFest.length);
  const chosenTotal = {
    'All Events': eventTotal + ceremonyTotal,
    'Ceremonial & General': ceremonyTotal,
  }[selectedBranch] ?? countEvents(departments.filter((dept) => dept.deptCode === selectedBranch));

  return (
    <section id="schedule" className="section section--surface">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Two-day schedule</span>
            <h2 className="section-header__title">Event schedule</h2>
            <p className="section-header__sub">
              The programme has {inWords(eventTotal, 'event')} from {departments.length} department fests,
              along with {ceremonyTotal} {ceremonyTotal === 1 ? 'ceremony' : 'ceremonies'}. Choose a day to see its events in
              time order, and save the ones you like to your planner. {earlyNote(meta.dates)}
            </p>
          </div>
        </div>

        <div className="day-switcher" role="tablist" aria-label="Choose fest day">
          {dayTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeDay.id === tab.id}
              className={`day-tab ${activeDay.id === tab.id ? 'is-active' : ''}`}
              onClick={() => setSelectedDay(tab.id)}
            >
              <span className="day-tab__label">{tab.label}</span>
              <span className="day-tab__date">{tab.when}</span>
              <span className="day-tab__count">
                {inWords(tab.count, 'event')}
              </span>
            </button>
          ))}
        </div>

        <div className="timeline-filter-header">
          <div
            className="schedule-track-bar"
            role="tablist"
            aria-label="Filter schedule by department"
          >
            {branchFilters.map((branch) => (
              <button
                key={branch}
                type="button"
                role="tab"
                aria-selected={selectedBranch === branch}
                className={`pill-btn pill-btn--sm ${
                  selectedBranch === branch ? 'is-active' : ''
                }`}
                onClick={() => chooseBranch(branch)}
              >
                {branch === 'Ceremonial & General' ? 'Ceremonies' : branch}
              </button>
            ))}
          </div>
          <span className="search-count">
            {inWords(visibleCount, 'event')}{' '}
            {{ [LATER]: 'to be announced', [EARLY]: 'before the fest' }[activeDay.id] || `on ${activeDay.label}`}, {chosenTotal} in all{selectedBranch === 'All Events' && ' with the ceremonies'}
          </span>
        </div>

        {slots.length === 0 ? (
          <p className="timeline-empty">
            {fullTimelineByDay.some((day) => day.entries.some((entry) => matchesBranch(entry)))
              ? `No ${selectedBranch} events here. Try another day or filter.`
              : `The ${selectedBranch} events will be announced soon.`}
          </p>
        ) : (
          <div className="timeline-rail" role="tabpanel" aria-label={`${activeDay.label} schedule`}>
            {slots.map((slot) => (
              <div key={slot.time} className="timeline-slot">
                <span className="timeline-node" aria-hidden="true" />
                <div className="timeline-slot__time">
                  <Clock size={14} />
                  <span>{slot.time}</span>
                </div>
                <div className="timeline-slot__events">
                  {slot.entries.map((entry) => {
                    const isSaved =
                      entry.isDepartmentEvent &&
                      savedEvents.some((item) => item.key === entry.saveKey);

                    return (
                      <div
                        key={entry.id}
                        className="timeline-card"
                        style={{ '--item-accent': entry.accent }}
                      >
                        <div className="timeline-card__main">
                          <h3 className="timeline-card__title">{entry.title}</h3>
                          <div className="timeline-card__meta">
                            <span>
                              <MapPin size={13} />
                              {entry.venue}
                            </span>
                            {entry.teamSize && (
                              <span>
                                <Users size={13} />
                                {entry.teamSize}
                              </span>
                            )}
                            {entry.prize && (
                              <span className="timeline-prize">
                                <Trophy size={13} />
                                {entry.prize}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="timeline-badges">
                          {entry.stage && <span className="timeline-general-pill">{entry.stage}</span>}
                          {entry.isDepartmentEvent ? (
                            <button
                              type="button"
                              className="timeline-branch-pill"
                              data-flight={entry.deptId}
                              onClick={() => onOpenBranchPage(entry.deptId)}
                              aria-label={`Open ${entry.festName} (${entry.deptCode}) fest page`}
                            >
                              <span>{entry.deptCode}</span>
                              <ArrowRight size={12} />
                            </button>
                          ) : (
                            <span className="timeline-general-pill">{entry.festName}</span>
                          )}
                          {entry.category && entry.category !== entry.festName && (
                            <span className="timeline-type-tag">{entry.category}</span>
                          )}
                        </div>

                        <div className="timeline-action">
                          {entry.isDepartmentEvent && (
                            <button
                              type="button"
                              className={`btn btn--sm timeline-save ${
                                isSaved ? 'btn--neon' : 'btn--outline'
                              }`}
                              aria-pressed={isSaved}
                              onClick={() =>
                                onToggleSaveEvent({ key: entry.saveKey, title: entry.title, deptCode: entry.deptCode })
                              }
                            >
                              {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
