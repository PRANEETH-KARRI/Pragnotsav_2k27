import { useState } from 'react';
import { dayBefore } from '../../data/eventTimes';
import AddButton from './AddButton';
import CardHead from './CardHead';
import Field from './Field';

const EMPTY_ITEM = { time: '', title: '', venue: '', track: 'General' };

/* The events are linked to a day by its label, so it changes once it is written and not letter by letter */
function DayLabel({ label, taken, onRename }) {
  const [text, setText] = useState(label);
  const finish = () => {
    const next = text.trim();
    if (next && !taken.includes(next)) onRename(next);
    else setText(label);
  };
  return <Field label="Day label" value={text} onChange={setText} onBlur={finish} hint="The events of the day follow when you leave this field" />;
}

/* One entry of the programme. children: fields only some entries have */
function ItemCard({ number, item, onChange, onRemove, children }) {
  return (
    <div className="admin-subcard">
      <CardHead title={`Item ${number}`} name={item.title} onRemove={onRemove} />
      <div className="admin-grid admin-grid--2">
        <Field label="Title" value={item.title} onChange={(v) => onChange({ title: v })} />
        {children}
        <Field label="Time" value={item.time} onChange={(v) => onChange({ time: v })} hint="Example: 02:00 PM. Empty: to be announced" />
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
    if (nextLabel === oldLabel) return;
    setDay(index, { label: nextLabel });
    // Keep department events on the matching day when a label changes.
    updateContent('departments', (prev) =>
      prev.map((dept) => ({
        ...dept,
        events: dept.events.map((ev) => {
          if (!ev.day?.includes(oldLabel)) return ev; // the day of an event can be both days
          return { ...ev, day: ev.day.replace(oldLabel, nextLabel), slot: ev.slot?.replace(oldLabel, nextLabel) };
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
              items: [...day.items, EMPTY_ITEM],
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
        The ceremonies and sessions of Pragnotsav itself. The events of the departments are under Departments and
        events, and come into the schedule of the website by themselves.
      </p>
      <div className="admin-card">
        <div className="admin-events-head">
          <h2 className="admin-section-title">Before the fest</h2>
          <AddButton label="Add item" onAdd={() => updateContent('beforeFest', (prev) => [...prev, { date: '', ...EMPTY_ITEM }])} />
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
            <DayLabel
              label={day.label}
              taken={scheduleDays.filter((other) => other !== day).map((other) => other.label)}
              onRename={(v) => renameDay(dayIndex, v)}
            />
            <Field label="Date" value={day.date} onChange={(v) => setDay(dayIndex, { date: v })} hint="Example: January 8, 2027" />
            <div className="admin-card__head admin-card__head--end">
              <AddButton label="Add item" onAdd={() => addItem(dayIndex)} />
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
