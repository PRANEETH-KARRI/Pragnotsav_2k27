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

function parseTimeToMinutes(timeStr) {
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export default function TimelineSection({
  savedEvents,
  onToggleSaveEvent,
  onOpenBranchPage,
}) {
  const { content } = useContent();
  const { departments, scheduleDays } = content;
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

    days.forEach((day) => {
      (day.items || []).forEach((item) => {
        day.entries.push({
          id: `general::${day.id}::${item.time}::${item.title}`,
          dayId: day.id,
          dayLabel: day.label,
          time: item.time,
          sortMinutes: parseTimeToMinutes(item.time),
          title: item.title,
          venue: item.venue,
          category: item.track,
          deptId: null,
          deptCode: 'ANITS',
          festName: item.track,
          accent: '#22D3EE',
          isDepartmentEvent: false,
        });
      });
    });

    departments.forEach((dept) => {
      dept.events.forEach((ev) => {
        const dayObj = days.find((day) => day.label === ev.day) || days[0];
        if (!dayObj) return;
        const timePart = ev.slot.includes(',')
          ? ev.slot.split(',')[1].trim()
          : ev.slot;

        dayObj.entries.push({
          id: `${dept.id}::${ev.title}`,
          dayId: dayObj.id,
          dayLabel: dayObj.label,
          time: timePart,
          sortMinutes: parseTimeToMinutes(timePart),
          title: ev.title,
          venue: dept.venue,
          category: ev.type,
          teamSize: ev.teamSize,
          slot: ev.slot,
          prize: ev.prize,
          deptId: dept.id,
          deptCode: dept.deptCode,
          festName: dept.festName,
          accent: dept.accent,
          isDepartmentEvent: true,
        });
      });
    });

    days.forEach((day) => {
      day.entries.sort(
        (a, b) =>
          a.sortMinutes - b.sortMinutes || a.deptCode.localeCompare(b.deptCode)
      );
    });

    return days;
  }, [departments, scheduleDays]);

  const matchesBranch = useCallback(
    (entry) => {
      if (selectedBranch === 'All Events') return true;
      if (selectedBranch === 'Ceremonial & General') return !entry.isDepartmentEvent;
      return entry.deptCode === selectedBranch;
    },
    [selectedBranch]
  );

  const dayTabs = useMemo(
    () =>
      fullTimelineByDay.map((day) => ({
        id: day.id,
        label: day.label,
        date: day.date,
        weekday: new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' }),
        count: day.entries.filter(matchesBranch).length,
      })),
    [fullTimelineByDay, matchesBranch]
  );

  const activeDay = fullTimelineByDay.find((d) => d.id === selectedDay) || fullTimelineByDay[0];

  // Group the selected day's events by start time so each slot is shown once
  const slots = useMemo(() => {
    const groups = [];
    activeDay.entries.filter(matchesBranch).forEach((entry) => {
      const last = groups[groups.length - 1];
      if (last && last.time === entry.time) {
        last.entries.push(entry);
      } else {
        groups.push({ time: entry.time, entries: [entry] });
      }
    });
    return groups;
  }, [activeDay, matchesBranch]);

  const visibleCount = slots.reduce((sum, slot) => sum + slot.entries.length, 0);

  return (
    <section id="schedule" className="section section--surface">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Two-day schedule</span>
            <h2 className="section-header__title">Event schedule</h2>
            <p className="section-header__sub">
              Pick a day to see its ceremonies and competitions in time order.
              Save events to your planner as you go.
            </p>
          </div>
        </div>

        <div className="day-switcher" role="tablist" aria-label="Choose fest day">
          {dayTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selectedDay === tab.id}
              className={`day-tab ${selectedDay === tab.id ? 'is-active' : ''}`}
              onClick={() => setSelectedDay(tab.id)}
            >
              <span className="day-tab__label">{tab.label}</span>
              <span className="day-tab__date">
                {tab.weekday}, {tab.date.replace(', 2027', '')}
              </span>
              <span className="day-tab__count">
                {tab.count} {tab.count === 1 ? 'event' : 'events'}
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
                onClick={() => setSelectedBranch(branch)}
              >
                {branch === 'Ceremonial & General' ? 'Ceremonies' : branch}
              </button>
            ))}
          </div>
          <span className="search-count">
            {visibleCount} {visibleCount === 1 ? 'event' : 'events'} on {activeDay.label}
          </span>
        </div>

        {slots.length === 0 ? (
          <p className="timeline-empty">
            No {selectedBranch} events on {activeDay.label}. Try another day or
            filter.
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
                      savedEvents.some((item) => item.key === entry.id);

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
                          {entry.category !== entry.festName && (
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
                                onToggleSaveEvent({
                                  key: entry.id,
                                  deptCode: entry.deptCode,
                                  festName: entry.festName,
                                  venue: entry.venue,
                                  accent: entry.accent,
                                  title: entry.title,
                                  type: entry.category,
                                  teamSize: entry.teamSize,
                                  slot: entry.slot,
                                  prize: entry.prize,
                                })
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
