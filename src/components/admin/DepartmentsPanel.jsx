import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { BEFORE_FEST } from '../../data/eventTimes';
import Field from './Field';

/* A list of people with their roles: change, add, remove */
function PeopleEditor({ title, list = [], role, onChange }) {
  const setPerson = (index, patch) => onChange(list.map((person, i) => (i === index ? { ...person, ...patch } : person)));
  return (
    <>
      <div className="admin-events-head">
        <h2 className="admin-section-title">{title}</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={() => onChange([...list, { name: '', role }])}>
          <Plus size={14} />
          <span>Add person</span>
        </button>
      </div>
      <div className="admin-list">
        {list.map((person, index) => (
          <div key={index} className="admin-subcard">
            <div className="admin-card__head">
              <strong>Person {index + 1}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove ${person.name || 'this person'}`}
                onClick={() => {
                  if (window.confirm('Remove this person?')) onChange(list.filter((_, i) => i !== index));
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="admin-grid admin-grid--2">
              <Field label="Name" value={person.name} onChange={(v) => setPerson(index, { name: v })} />
              <Field label="Role" value={person.role} onChange={(v) => setPerson(index, { role: v })} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* The rounds an event holds before the fest; its own day and slot, if it has them, are then the final round */
function RoundsEditor({ list = [], lastDay, onChange }) {
  const setRound = (index, patch) => onChange(list.map((round, i) => (i === index ? { ...round, ...patch } : round)));
  return (
    <>
      <div className="admin-events-head">
        <span className="admin-field__label">Rounds before the fest</span>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={() => onChange([...list, { name: `Round ${list.length + 1}`, date: '', time: '', venue: '' }])}
        >
          <Plus size={14} />
          <span>Add round</span>
        </button>
      </div>
      {list.length > 0 && (
        <div className="admin-list">
          {list.map((round, index) => (
            <div key={index} className="admin-subcard">
              <div className="admin-card__head">
                <strong>{round.name || `Round ${index + 1}`}</strong>
                <button
                  type="button"
                  className="admin-icon-btn"
                  aria-label={`Remove ${round.name || `round ${index + 1}`}`}
                  onClick={() => {
                    if (window.confirm('Remove this round?')) onChange(list.filter((_, i) => i !== index));
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="admin-grid admin-grid--2">
                <Field label="Round name" value={round.name} onChange={(v) => setRound(index, { name: v })} />
                <Field label="Date" type="date" max={lastDay} value={round.date} onChange={(v) => setRound(index, { date: v })} />
                <Field label="Time" value={round.time} onChange={(v) => setRound(index, { time: v })} hint="Example: 02:00 PM" />
                <Field label="Venue" value={round.venue} onChange={(v) => setRound(index, { venue: v })} hint="Empty: the venue of the event" />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* The day before the fest as 2027-01-06, the last one a round before it can have */
function dayBefore(date) {
  const day = new Date(date);
  if (Number.isNaN(day.getTime())) return undefined;
  day.setDate(day.getDate() - 1);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

export default function DepartmentsPanel({ content, updateContent }) {
  const { departments, scheduleDays } = content;
  const [selectedId, setSelectedId] = useState(departments[0]?.id || '');
  const dept = departments.find((d) => d.id === selectedId) || departments[0];
  const labels = scheduleDays.map((day) => day.label);
  const dayLabels = [...labels, ...(labels.length > 1 ? [labels.join(' & ')] : []), BEFORE_FEST];

  const updateDept = (updater) =>
    updateContent('departments', (prev) =>
      prev.map((item) => (item.id === dept.id ? updater(item) : item))
    );

  const setField = (field, value) => updateDept((item) => ({ ...item, [field]: value }));
  const setHod = (field, value) =>
    updateDept((item) => ({ ...item, hod: { ...item.hod, [field]: value } }));

  const setEvent = (index, patch) =>
    updateDept((item) => ({
      ...item,
      events: item.events.map((ev, i) => (i === index ? { ...ev, ...patch } : ev)),
    }));

  // Saved edits are live at once, so a new event starts empty and not with made-up details
  const addEvent = () =>
    updateDept((item) => ({
      ...item,
      events: [
        ...item.events,
        { title: 'New event', type: '', day: '', slot: '', venue: '', teamSize: '', fee: '', prize: '', format: '', rules: [], rounds: [], registerUrl: '' },
      ],
    }));

  const removeEvent = (index) => {
    if (!window.confirm('Remove this event?')) return;
    updateDept((item) => ({
      ...item,
      events: item.events.filter((_, i) => i !== index),
    }));
  };

  if (!dept) return <p className="admin-empty">No departments found.</p>;

  return (
    <div className="admin-panel">
      <div className="admin-dept-switch" role="tablist" aria-label="Choose department">
        {departments.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`pill-btn ${item.id === dept.id ? 'is-active' : ''}`}
            onClick={() => setSelectedId(item.id)}
          >
            {item.deptCode}
          </button>
        ))}
      </div>

      <h2 className="admin-section-title">{dept.festName} details</h2>
      <div className="admin-grid admin-grid--2">
        <Field label="Fest name" value={dept.festName} onChange={(v) => setField('festName', v)} />
        <Field label="Department name" value={dept.deptName} onChange={(v) => setField('deptName', v)} />
        <Field label="Department code" value={dept.deptCode} onChange={(v) => setField('deptCode', v)} />
        <Field label="Accent color" value={dept.accent} onChange={(v) => setField('accent', v)} hint="Hex color, for example #22D3EE" />
        <Field label="Venue" value={dept.venue} onChange={(v) => setField('venue', v)} />
        <Field label="Email" value={dept.email} onChange={(v) => setField('email', v)} />
        <Field label="Instagram handle" value={dept.instagram} onChange={(v) => setField('instagram', v)} hint="For example @cursors_anits" />
        <Field label="Total prize pool" value={dept.totalPrize} onChange={(v) => setField('totalPrize', v)} />
        <Field label="HOD name" value={dept.hod?.name} onChange={(v) => setHod('name', v)} />
        <Field label="HOD role" value={dept.hod?.role} onChange={(v) => setHod('role', v)} />
        <Field label="HOD qualification" value={dept.hod?.qualification} onChange={(v) => setHod('qualification', v)} />
        <Field label="HOD experience" value={dept.hod?.experience} onChange={(v) => setHod('experience', v)} />
        <Field label="Registration link" value={dept.registerUrl} onChange={(v) => setField('registerUrl', v.trim())} hint="The Register button beside the poster" />
        <Field label="Fest website" value={dept.websiteUrl} onChange={(v) => setField('websiteUrl', v.trim())} />
      </div>
      <Field
        label="Note on passes and fees"
        value={dept.registerNote}
        onChange={(v) => setField('registerNote', v)}
        multiline
        rows={2}
      />
      <Field
        label="Short description"
        value={dept.shortDesc}
        onChange={(v) => setField('shortDesc', v)}
        multiline
        rows={3}
      />

      <PeopleEditor title="Department faculty" list={dept.facultyMembers} role="Professor" onChange={(list) => setField('facultyMembers', list)} />
      <PeopleEditor title="Faculty coordinators" list={dept.facultyCoordinators} role="Faculty Co-ordinator" onChange={(list) => setField('facultyCoordinators', list)} />
      <PeopleEditor title="Student coordinators" list={dept.studentCoordinators} role="Student Co-ordinator" onChange={(list) => setField('studentCoordinators', list)} />

      <div className="admin-events-head">
        <h2 className="admin-section-title">{dept.events.length} events</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={addEvent}>
          <Plus size={14} />
          <span>Add event</span>
        </button>
      </div>

      <div className="admin-list">
        {dept.events.map((ev, index) => (
          <div key={`${dept.id}-${index}`} className="admin-card">
            <div className="admin-card__head">
              <strong>Event {index + 1}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove ${ev.title}`}
                onClick={() => removeEvent(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="admin-grid admin-grid--3">
              <Field label="Title" value={ev.title} onChange={(v) => setEvent(index, { title: v })} />
              <Field label="Type" value={ev.type} onChange={(v) => setEvent(index, { type: v })} />
              <label className="admin-field">
                <span className="admin-field__label">Day at the fest</span>
                <select
                  value={ev.day}
                  onChange={(e) => setEvent(index, { day: e.target.value })}
                >
                  <option value="">To be announced</option>
                  {dayLabels.map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Slot" value={ev.slot} onChange={(v) => setEvent(index, { slot: v })} hint="Example: Day 02, 10:00 AM" />
              <Field label="Venue" value={ev.venue} onChange={(v) => setEvent(index, { venue: v })} hint="Empty: the venue of the department" />
              <Field label="Team size" value={ev.teamSize} onChange={(v) => setEvent(index, { teamSize: v })} />
              <Field label="Entry fee" value={ev.fee} onChange={(v) => setEvent(index, { fee: v })} hint="Example: INR 50" />
              <Field label="Prize" value={ev.prize} onChange={(v) => setEvent(index, { prize: v })} />
              <Field label="Registration link" value={ev.registerUrl} onChange={(v) => setEvent(index, { registerUrl: v.trim() })} />
            </div>
            <RoundsEditor list={ev.rounds} lastDay={dayBefore(scheduleDays[0]?.date)} onChange={(rounds) => setEvent(index, { rounds })} />
            <Field
              label="Format"
              value={ev.format}
              onChange={(v) => setEvent(index, { format: v })}
              multiline
              rows={2}
            />
            <Field
              label="Rules (one per line)"
              value={(ev.rules || []).join('\n')}
              onChange={(v) =>
                setEvent(index, {
                  rules: v.split('\n').map((line) => line.trim()).filter(Boolean),
                })
              }
              multiline
              rows={3}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
