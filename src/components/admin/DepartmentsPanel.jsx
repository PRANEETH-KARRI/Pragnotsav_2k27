import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Field from './Field';

export default function DepartmentsPanel({ content, updateContent }) {
  const { departments, scheduleDays } = content;
  const [selectedId, setSelectedId] = useState(departments[0]?.id || '');
  const dept = departments.find((d) => d.id === selectedId) || departments[0];
  const dayLabels = scheduleDays.map((day) => day.label);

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

  const addEvent = () => {
    const dayLabel = dayLabels[0] || 'Day 01';
    updateDept((item) => ({
      ...item,
      events: [
        ...item.events,
        {
          title: 'New event',
          type: 'Technical',
          day: dayLabel,
          slot: `${dayLabel}, 10:00 AM`,
          teamSize: '1 - 2 Members',
          prize: 'INR 10,000',
          format: 'Describe the competition format.',
          rules: ['Add a rule.'],
        },
      ],
    }));
  };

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
        <Field label="Department page URL" value={dept.deptUrl} onChange={(v) => setField('deptUrl', v)} />
      </div>
      <Field
        label="Short description"
        value={dept.shortDesc}
        onChange={(v) => setField('shortDesc', v)}
        multiline
        rows={3}
      />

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
                <span className="admin-field__label">Day</span>
                <select
                  value={ev.day}
                  onChange={(e) => setEvent(index, { day: e.target.value })}
                >
                  {dayLabels.map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Slot" value={ev.slot} onChange={(v) => setEvent(index, { slot: v })} hint="Example: Day 02, 10:00 AM" />
              <Field label="Team size" value={ev.teamSize} onChange={(v) => setEvent(index, { teamSize: v })} />
              <Field label="Prize" value={ev.prize} onChange={(v) => setEvent(index, { prize: v })} />
            </div>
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
