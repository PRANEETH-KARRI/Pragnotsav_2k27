import { Plus, Trash2 } from 'lucide-react';
import Field from './Field';

export default function SchedulePanel({ content, updateContent }) {
  const { scheduleDays } = content;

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
    if (!window.confirm('Remove this schedule item?')) return;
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
              <div key={`${day.id}-${itemIndex}`} className="admin-subcard">
                <div className="admin-card__head">
                  <strong>Item {itemIndex + 1}</strong>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => removeItem(dayIndex, itemIndex)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="admin-grid admin-grid--2">
                  <Field label="Time" value={item.time} onChange={(v) => setItem(dayIndex, itemIndex, { time: v })} />
                  <Field label="Title" value={item.title} onChange={(v) => setItem(dayIndex, itemIndex, { title: v })} />
                  <Field label="Venue" value={item.venue} onChange={(v) => setItem(dayIndex, itemIndex, { venue: v })} />
                  <Field label="Track" value={item.track} onChange={(v) => setItem(dayIndex, itemIndex, { track: v })} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
