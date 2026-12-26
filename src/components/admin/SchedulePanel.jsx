import { Plus, Trash2 } from 'lucide-react';
import { dayBefore } from '../../data/eventTimes';
import Field from './Field';

/* One entry of the programme. children: fields only some entries have */
function ItemCard({ number, item, onChange, onRemove, children }) {
  return (
    <div className="admin-subcard">
      <div className="admin-card__head">
        <strong>Item {number}</strong>
        <button
          type="button"
          className="admin-icon-btn"
          aria-label={`Remove ${item.title}`}
          onClick={() => {
            if (window.confirm('Remove this schedule item?')) onRemove();
          }}
        >
          <Trash2 size={15} />
        </button>
      </div>
      <div className="admin-grid admin-grid--2">
        {children}
        <Field label="Time" value={item.time} onChange={(v) => onChange({ time: v })} hint="Empty: to be announced" />
        <Field label="Title" value={item.title} onChange={(v) => onChange({ title: v })} />
        <Field label="Venue" value={item.venue} onChange={(v) => onChange({ venue: v })} hint="Empty: to be announced" />
        <Field label="Track" value={item.track} onChange={(v) => onChange({ track: v })} />
      </div>
    </div>
  );
}

export default function SchedulePanel({ content, updateContent }) {
  const { scheduleDays, beforeFest } = content;

  const setEarly = (index, patch) =>
    updateContent('beforeFest', (prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const setDay = (index, patch) => {
    updateContent('scheduleDays', (prev) =>
      prev.map((day, i) => (i === index ? { ...day, ...patch } : day))
    );
  };

  const renameDay = (index, nextLabel) => {
    const oldLabel = scheduleDays[index]?.label;
    if (!nextLabel || nextLabel === oldLabel) return;
    setDay(index, { label: nextLabel });
    // Keep department events on the matching day when a label changes.
    updateContent('departments', (prev) =>
      prev.map((dept) => ({
        ...dept,
        events: dept.events.map((ev) => {
          if (ev.day !== oldLabel) return ev;
          return {
            ...ev,
            day: nextLabel,
            slot: ev.slot.startsWith(oldLabel)
              ? nextLabel + ev.slot.slice(oldLabel.length)
              : ev.slot,
          };
        }),
      }))
    );
  };

  const setItem = (dayIndex, itemIndex, patch) => {
    updateContent('scheduleDays', (prev) =>
      prev.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              items: day.items.map((item, j) =>
                j === itemIndex ? { ...item, ...patch } : item
              ),
            }
          : day
      )
    );
  };

  const addItem = (dayIndex) => {
    updateContent('scheduleDays', (prev) =>
      prev.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              items: [
                ...day.items,
                {
                  time: '10:00 AM',
                  title: 'New session',
                  venue: 'ANITS Campus',
                  track: 'General',
                },
              ],
            }
          : day
      )
    );
  };

  const removeItem = (dayIndex, itemIndex) => {
    updateContent('scheduleDays', (prev) =>
      prev.map((day, i) =>
        i === dayIndex
          ? { ...day, items: day.items.filter((_, j) => j !== itemIndex) }
          : day
      )
    );
  };

  return (
    <div className="admin-panel">
      <p className="admin-note">
        Keep day labels like Day 01 and Day 02 so department events stay linked.
        If you rename a day here, linked events update with it.
      </p>
      <div className="admin-card">
        <div className="admin-events-head">
          <h2 className="admin-section-title">Before the fest</h2>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() =>
              updateContent('beforeFest', (prev) => [
                ...prev,
                { date: '', time: '', title: 'New session', venue: '', track: 'General' },
              ])
            }
          >
            <Plus size={14} />
            <span>Add item</span>
          </button>
        </div>
        <div className="admin-list">
          {beforeFest.map((item, index) => (
            <ItemCard
              key={index}
              number={index + 1}
              item={item}
              onChange={(patch) => setEarly(index, patch)}
              onRemove={() => updateContent('beforeFest', (prev) => prev.filter((_, i) => i !== index))}
            >
              <Field
                label="Date"
                type="date"
                max={dayBefore(scheduleDays[0]?.date)}
                value={item.date}
                onChange={(v) => setEarly(index, { date: v })}
                hint="Shown on the home page until this day is over"
              />
            </ItemCard>
          ))}
        </div>
      </div>
      {scheduleDays.map((day, dayIndex) => (
        <div key={day.id} className="admin-card">
          <div className="admin-grid admin-grid--3">
            <Field label="Day label" value={day.label} onChange={(v) => renameDay(dayIndex, v)} />
            <Field label="Date" value={day.date} onChange={(v) => setDay(dayIndex, { date: v })} hint="Example: January 8, 2027" />
            <div className="admin-card__head admin-card__head--end">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => addItem(dayIndex)}
              >
                <Plus size={14} />
                <span>Add item</span>
              </button>
            </div>
          </div>

          <div className="admin-list">
            {day.items.map((item, itemIndex) => (
              <ItemCard
                key={`${day.id}-${itemIndex}`}
                number={itemIndex + 1}
                item={item}
                onChange={(patch) => setItem(dayIndex, itemIndex, patch)}
                onRemove={() => removeItem(dayIndex, itemIndex)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
