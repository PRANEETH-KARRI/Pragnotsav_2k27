import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cloud,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Power,
  PowerOff,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  SYS_ADMIN_EMAIL,
  getSysAdminSession,
  onSysAdminAuthChange,
  signInSysAdmin,
  signOutSysAdmin,
} from '../lib/supabaseClient';
import { useContent } from '../content/ContentContext';
import '../styles/admin.css';

const NAV_GROUPS = [
  {
    label: 'Site',
    items: [
      { id: 'kill', label: 'Kill switch', desc: 'Take the public website offline, or bring it back.' },
    ],
  },
  {
    label: 'Fest',
    items: [
      { id: 'fest', label: 'Fest details', desc: 'Name, dates, venue, contact, social links and home page stats.' },
      { id: 'schedule', label: 'Schedule', desc: 'The day-by-day timeline of the fest.' },
      { id: 'experiences', label: 'Experiences', desc: 'The campus experiences strip on the home page.' },
    ],
  },
  {
    label: 'Departments',
    items: [
      { id: 'departments', label: 'Departments and events', desc: 'Each department fest, its people and its competitions.' },
    ],
  },
  {
    label: 'Media',
    items: [
      { id: 'photos', label: 'Photos and gallery', desc: 'The home gallery and every department gallery.' },
    ],
  },
  {
    label: 'Information',
    items: [
      { id: 'sponsors', label: 'Sponsors', desc: 'Partners shown in the sponsors section.' },
      { id: 'faq', label: 'FAQ and legacy', desc: 'Questions and answers, and the Silver Jubilee stats.' },
      { id: 'rules', label: 'Rules and guide', desc: 'Participation steps and the general rules.' },
    ],
  },
  {
    label: 'Appearance',
    items: [
      { id: 'banners', label: 'Section banners', desc: 'Full-screen cards shown when moving between sections.' },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label }))
);

const RULE_ICON_OPTIONS = ['ticket', 'trophy', 'shield', 'award'];

const BANNER_LABELS = {
  top: 'Home (top)',
  departments: 'Department fests',
  schedule: 'Schedule',
  rules: 'Rules',
  gallery: 'Gallery',
  sponsors: 'Sponsors',
  about: 'About and FAQ',
};

function Field({ label, value, onChange, multiline = false, rows = 3, hint }) {
  return (
    <label className="admin-field">
      <span className="admin-field__label">{label}</span>
      {multiline ? (
        <textarea
          rows={rows}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type="text"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && <span className="admin-field__hint">{hint}</span>}
    </label>
  );
}

function SysAdminLogin({ onLogin, onExit }) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const { user, error: signInError } = await signInSysAdmin(SYS_ADMIN_EMAIL, password);
      if (signInError || !user) {
        setError(signInError || 'Invalid Sys Admin credentials.');
        return;
      }
      onLogin(user);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <span className="admin-badge">
          <Lock size={12} aria-hidden="true" />
          <span>Sys Admin</span>
        </span>
        <h1 className="admin-login__title">Sys Admin Sign In</h1>
        <p className="admin-login__sub">
          Sign in with your single authorized Pragnotsav 2K27 Sys Admin account to manage fest content and sync changes to Supabase.
        </p>

        <input
          type="text"
          name="username"
          value={SYS_ADMIN_EMAIL}
          autoComplete="username"
          readOnly
          hidden
        />
        <label className="admin-field">
          <span className="admin-field__label">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--neon admin-submit" disabled={submitting}>
          {submitting ? 'Verifying...' : 'Sign in as Sys Admin'}
        </button>

        <button type="button" className="btn btn--outline btn--sm" onClick={onExit}>
          <ArrowLeft size={15} />
          <span>Back to website</span>
        </button>
      </form>
    </main>
  );
}

function FestPanel({ content, updateContent }) {
  const { meta, socials } = content;
  const setMeta = (field, value) =>
    updateContent('meta', (prev) => ({ ...prev, [field]: value }));
  const setSocial = (field, value) =>
    updateContent('socials', (prev) => ({ ...prev, [field]: value }));

  return (
    <div className="admin-panel">
      <div className="admin-grid admin-grid--2">
        <Field label="Fest name" value={meta.name} onChange={(v) => setMeta('name', v)} />
        <Field label="Tagline" value={meta.tagline} onChange={(v) => setMeta('tagline', v)} />
        <Field label="Edition" value={meta.edition} onChange={(v) => setMeta('edition', v)} />
        <Field label="Years badge" value={meta.yearsBadge} onChange={(v) => setMeta('yearsBadge', v)} />
        <Field
          label="Dates text"
          value={meta.dates}
          onChange={(v) => setMeta('dates', v)}
          hint="Shown on the hero, department pages, intro and planner."
        />
        <Field
          label="Inauguration label"
          value={meta.inaugurationLabel}
          onChange={(v) => setMeta('inaugurationLabel', v)}
        />
        <Field
          label="Countdown target (ISO date)"
          value={meta.targetIso}
          onChange={(v) => setMeta('targetIso', v)}
          hint="Example: 2027-01-07T09:00:00+05:30"
        />
        <Field label="Motto" value={meta.motto} onChange={(v) => setMeta('motto', v)} />
        <Field label="Organizer" value={meta.organizer} onChange={(v) => setMeta('organizer', v)} />
        <Field label="Council tagline" value={meta.councilTagline} onChange={(v) => setMeta('councilTagline', v)} />
        <Field label="Institution" value={meta.institution} onChange={(v) => setMeta('institution', v)} />
        <Field label="Location" value={meta.location} onChange={(v) => setMeta('location', v)} />
        <Field label="Prize pool" value={meta.prizePool} onChange={(v) => setMeta('prizePool', v)} />
        <Field label="Contact email" value={meta.email} onChange={(v) => setMeta('email', v)} />
        <Field label="Instagram URL" value={socials.instagram} onChange={(v) => setSocial('instagram', v)} />
        <Field label="LinkedIn URL" value={socials.linkedin} onChange={(v) => setSocial('linkedin', v)} />
      </div>

      <h2 className="admin-section-title admin-section-title--spaced">
        Home page stats
      </h2>
      <p className="admin-note">
        Expected footfall and colleges are sample numbers for now. Change them
        to real values before launch. Competitions and Engineering Departments
        update automatically from your department data.
      </p>
      <div className="admin-list admin-list--two">
        {content.homeStats.map((stat, index) => (
          <div key={stat.id || index} className="admin-card">
            <div className="admin-grid admin-grid--2">
              <label className="admin-field">
                <span className="admin-field__label">Value</span>
                <input
                  type="number"
                  value={stat.value}
                  disabled={stat.id === 'events' || stat.id === 'departments'}
                  onChange={(e) =>
                    updateContent('homeStats', (prev) =>
                      prev.map((item, i) =>
                        i === index
                          ? { ...item, value: Number(e.target.value) || 0 }
                          : item
                      )
                    )
                  }
                />
              </label>
              <Field
                label="Label"
                value={stat.label}
                onChange={(v) =>
                  updateContent('homeStats', (prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, label: v } : item
                    )
                  )
                }
              />
            </div>
            {(stat.id === 'events' || stat.id === 'departments') && (
              <span className="admin-field__hint">
                Counted automatically from departments and events.
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DepartmentsPanel({ content, updateContent }) {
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

function SchedulePanel({ content, updateContent }) {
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

function ExperiencesPanel({ content, updateContent }) {
  const { experiences } = content;
  const setItem = (index, patch) =>
    updateContent('experiences', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  const addItem = () =>
    updateContent('experiences', (prev) => [
      ...prev,
      {
        id: `experience-${Date.now()}`,
        title: 'New experience',
        meta: 'Day 01, 10:00 AM',
        desc: 'Describe this campus experience.',
        accent: '#22D3EE',
      },
    ]);
  const removeItem = (index) => {
    if (!window.confirm('Remove this experience?')) return;
    updateContent('experiences', (prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-panel">
      <div className="admin-events-head">
        <h2 className="admin-section-title">Campus experiences strip</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={addItem}>
          <Plus size={14} />
          <span>Add experience</span>
        </button>
      </div>
      <div className="admin-list">
        {experiences.map((exp, index) => (
          <div key={exp.id || index} className="admin-card">
            <div className="admin-card__head">
              <strong>Experience {index + 1}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove ${exp.title}`}
                onClick={() => removeItem(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="admin-grid admin-grid--2">
              <Field label="Title" value={exp.title} onChange={(v) => setItem(index, { title: v })} />
              <Field label="Meta" value={exp.meta} onChange={(v) => setItem(index, { meta: v })} />
              <Field label="Accent color" value={exp.accent} onChange={(v) => setItem(index, { accent: v })} />
            </div>
            <Field label="Description" value={exp.desc} onChange={(v) => setItem(index, { desc: v })} multiline rows={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

function SponsorsPanel({ content, updateContent }) {
  const { sponsors } = content;
  const tiers = [
    'Title Sponsor',
    'Platinum Partner',
    'Technology Partner',
    'Associate Partner',
    'Community Partner',
  ];
  const setItem = (index, patch) =>
    updateContent('sponsors', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  const addItem = () =>
    updateContent('sponsors', (prev) => [
      ...prev,
      {
        id: `sponsor-${Date.now()}`,
        name: 'New partner',
        code: 'NP',
        tier: 'Associate Partner',
        role: 'Describe the partnership.',
        accent: '#22D3EE',
      },
    ]);
  const removeItem = (index) => {
    if (!window.confirm('Remove this sponsor?')) return;
    updateContent('sponsors', (prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-panel">
      <p className="admin-note">
        The sponsor list below is mock data. Replace these names with confirmed
        partners before the fest goes public.
      </p>
      <div className="admin-events-head">
        <h2 className="admin-section-title">Sponsors and partners</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={addItem}>
          <Plus size={14} />
          <span>Add sponsor</span>
        </button>
      </div>
      <div className="admin-list">
        {sponsors.map((sponsor, index) => (
          <div key={sponsor.id || index} className="admin-card">
            <div className="admin-card__head">
              <strong>{sponsor.name}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove ${sponsor.name}`}
                onClick={() => removeItem(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="admin-grid admin-grid--3">
              <Field label="Name" value={sponsor.name} onChange={(v) => setItem(index, { name: v })} />
              <Field label="Code" value={sponsor.code} onChange={(v) => setItem(index, { code: v })} />
              <label className="admin-field">
                <span className="admin-field__label">Tier</span>
                <select value={sponsor.tier} onChange={(e) => setItem(index, { tier: e.target.value })}>
                  {tiers.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Accent color" value={sponsor.accent} onChange={(v) => setItem(index, { accent: v })} />
            </div>
            <Field label="Role" value={sponsor.role} onChange={(v) => setItem(index, { role: v })} multiline rows={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqPanel({ content, updateContent }) {
  const { faqs, legacyStats } = content;
  const setFaq = (index, patch) =>
    updateContent('faqs', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  const addFaq = () =>
    updateContent('faqs', (prev) => [
      ...prev,
      { q: 'New question?', a: 'Add the answer here.' },
    ]);
  const removeFaq = (index) => {
    if (!window.confirm('Remove this FAQ?')) return;
    updateContent('faqs', (prev) => prev.filter((_, i) => i !== index));
  };
  const setStat = (index, patch) =>
    updateContent('legacyStats', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );

  return (
    <div className="admin-panel">
      <div className="admin-events-head">
        <h2 className="admin-section-title">FAQ</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={addFaq}>
          <Plus size={14} />
          <span>Add FAQ</span>
        </button>
      </div>
      <div className="admin-list">
        {faqs.map((item, index) => (
          <div key={index} className="admin-card">
            <div className="admin-card__head">
              <strong>Question {index + 1}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove FAQ ${index + 1}`}
                onClick={() => removeFaq(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <Field label="Question" value={item.q} onChange={(v) => setFaq(index, { q: v })} />
            <Field label="Answer" value={item.a} onChange={(v) => setFaq(index, { a: v })} multiline rows={3} />
          </div>
        ))}
      </div>

      <h2 className="admin-section-title admin-section-title--spaced">Silver Jubilee legacy stats</h2>
      <div className="admin-list admin-list--two">
        {legacyStats.map((stat, index) => (
          <div key={index} className="admin-card">
            <div className="admin-grid admin-grid--2">
              <Field label="Value" value={stat.value} onChange={(v) => setStat(index, { value: v })} />
              <Field label="Label" value={stat.label} onChange={(v) => setStat(index, { label: v })} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RulesPanel({ content, updateContent }) {
  const { participationSteps, generalRules } = content;
  const setStep = (index, patch) =>
    updateContent('participationSteps', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  const addStep = () =>
    updateContent('participationSteps', (prev) => [
      ...prev,
      { title: 'New step', text: 'Describe this step.' },
    ]);
  const removeStep = (index) => {
    if (!window.confirm('Remove this step?')) return;
    updateContent('participationSteps', (prev) => prev.filter((_, i) => i !== index));
  };

  const setGroup = (index, patch) =>
    updateContent('generalRules', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  const addGroup = () =>
    updateContent('generalRules', (prev) => [
      ...prev,
      { id: `rules-${Date.now()}`, title: 'New rule group', icon: 'shield', rules: ['Add a rule here.'] },
    ]);
  const removeGroup = (index) => {
    if (!window.confirm('Remove this rule group?')) return;
    updateContent('generalRules', (prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-panel">
      <div className="admin-events-head">
        <h2 className="admin-section-title">Participation steps</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={addStep}>
          <Plus size={14} />
          <span>Add step</span>
        </button>
      </div>
      <div className="admin-list admin-list--two">
        {participationSteps.map((step, index) => (
          <div key={index} className="admin-card">
            <div className="admin-card__head">
              <strong>Step {index + 1}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove step ${index + 1}`}
                onClick={() => removeStep(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <Field label="Title" value={step.title} onChange={(v) => setStep(index, { title: v })} />
            <Field label="Text" value={step.text} onChange={(v) => setStep(index, { text: v })} multiline rows={2} />
          </div>
        ))}
      </div>

      <div className="admin-events-head admin-section-title--spaced">
        <h2 className="admin-section-title">General rules</h2>
        <button type="button" className="btn btn--outline btn--sm" onClick={addGroup}>
          <Plus size={14} />
          <span>Add rule group</span>
        </button>
      </div>
      <div className="admin-list">
        {generalRules.map((group, index) => (
          <div key={group.id || index} className="admin-card">
            <div className="admin-card__head">
              <strong>{group.title || `Group ${index + 1}`}</strong>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label={`Remove rule group ${index + 1}`}
                onClick={() => removeGroup(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="admin-grid admin-grid--2">
              <Field label="Title" value={group.title} onChange={(v) => setGroup(index, { title: v })} />
              <label className="admin-field">
                <span className="admin-field__label">Icon</span>
                <select value={group.icon} onChange={(e) => setGroup(index, { icon: e.target.value })}>
                  {RULE_ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Field
              label="Rules"
              value={(group.rules || []).join('\n')}
              onChange={(v) => setGroup(index, { rules: v.split('\n') })}
              multiline
              rows={Math.max(3, (group.rules || []).length + 1)}
              hint="One rule per line."
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function BannersPanel({ content, updateContent }) {
  const { sectionCards } = content;
  const setCard = (id, patch) =>
    updateContent('sectionCards', (prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  return (
    <div className="admin-panel">
      <h2 className="admin-section-title">Section banners</h2>
      <p className="admin-note">
        Full-screen cards shown when a visitor jumps from a department page back to a home
        section. Home and Schedule always show the fest dates as their small line.
      </p>
      <div className="admin-list admin-list--two">
        {Object.entries(sectionCards).map(([id, card]) => (
          <div key={id} className="admin-card">
            <div className="admin-card__head">
              <strong>{BANNER_LABELS[id] || id}</strong>
            </div>
            <div className="admin-grid admin-grid--2">
              <Field label="Kicker" value={card.kicker} onChange={(v) => setCard(id, { kicker: v })} />
              <Field label="Title" value={card.title} onChange={(v) => setCard(id, { title: v })} />
              <Field label="Small line" value={card.meta} onChange={(v) => setCard(id, { meta: v })} />
              <Field label="Watermark" value={card.watermark} onChange={(v) => setCard(id, { watermark: v })} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function readCompressedImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new window.Image();
      img.onload = () => {
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82) || dataUrl);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function KillSwitchPanel({ content, updateContent }) {
  const control = content.siteControl || { killSwitch: false, title: '', message: '', images: [] };
  const images = control.images || [];
  const [uploading, setUploading] = useState(false);
  const isOff = Boolean(control.killSwitch);

  const setControl = (patch) =>
    updateContent('siteControl', (prev = {}) => ({ ...prev, ...patch }));
  const setImages = (updater) =>
    updateContent('siteControl', (prev = {}) => ({ ...prev, images: updater(prev.images || []) }));

  function toggle() {
    if (!isOff) {
      if (!window.confirm('Turn the kill switch ON? Visitors will see a blank screen instead of the website.')) return;
      setControl({ killSwitch: true });
    } else {
      setControl({ killSwitch: false });
    }
  }

  async function handleFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file, idx) => ({
          id: `kill-${Date.now()}-${idx}`,
          src: await readCompressedImage(file),
          caption: '',
        }))
      );
      setImages((prev) => [...prev, ...uploaded.filter((img) => img.src)]);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const addImageUrl = () =>
    setImages((prev) => [...prev, { id: `kill-${Date.now()}`, src: '', caption: '' }]);
  const updateImage = (index, patch) =>
    setImages((prev) => prev.map((img, i) => (i === index ? { ...img, ...patch } : img)));
  const removeImage = (index) => {
    if (!window.confirm('Remove this image from the kill switch screen?')) return;
    setImages((prev) => prev.filter((_, i) => i !== index));
  };
  const moveImage = (index, dir) =>
    setImages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <div className="admin-panel">
      <div className={`admin-kill ${isOff ? 'is-off' : 'is-live'}`}>
        <div className="admin-kill__status">
          <span className="admin-kill__dot" aria-hidden="true" />
          <div>
            <h2 className="admin-kill__title">
              {isOff ? 'Website is off' : 'Website is live'}
            </h2>
            <p className="admin-kill__desc">
              {isOff
                ? 'Visitors see the blank screen below instead of the website. Sys Admin stays available.'
                : 'Visitors see the full Pragnotsav 2K27 website.'}
            </p>
          </div>
        </div>
        <div className="admin-kill__actions">
          <button
            type="button"
            className={`btn btn--sm ${isOff ? 'btn--neon' : 'btn--crimson'}`}
            onClick={toggle}
            aria-pressed={isOff}
          >
            {isOff ? <Power size={15} /> : <PowerOff size={15} />}
            <span>{isOff ? 'Turn website back on' : 'Turn website off'}</span>
          </button>
          <a className="btn btn--outline btn--sm" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} />
            <span>Open website</span>
          </a>
        </div>
      </div>

      <p className="admin-note">
        Saved to Supabase automatically. Visitors get the change when they open or reload the
        site, or come back to its tab.
      </p>

      <h2 className="admin-section-title admin-section-title--spaced">Blank screen content (optional)</h2>
      <p className="admin-note">
        Leave everything empty for a fully blank screen, or add a title, message and images to
        show while the website is off.
      </p>
      <div className="admin-grid admin-grid--2">
        <Field label="Title" value={control.title} onChange={(v) => setControl({ title: v })} />
        <Field label="Message" value={control.message} onChange={(v) => setControl({ message: v })} multiline rows={3} />
      </div>

      <div className="admin-events-head admin-section-title--spaced">
        <h2 className="admin-section-title">Images ({images.length})</h2>
        <div className="admin-photo-actions">
          <label className="btn btn--neon btn--sm admin-upload-btn">
            <Upload size={14} />
            <span>{uploading ? 'Processing…' : 'Upload image(s)'}</span>
            <input type="file" accept="image/*" multiple hidden onChange={handleFilesSelected} />
          </label>
          <button type="button" className="btn btn--outline btn--sm" onClick={addImageUrl}>
            <Plus size={14} />
            <span>Add image URL</span>
          </button>
        </div>
      </div>

      {images.length === 0 ? (
        <p className="admin-empty">No images yet. Upload a poster or notice, or add an image URL.</p>
      ) : (
        <div className="admin-list admin-list--two">
          {images.map((img, index) => (
            <div key={img.id || index} className="admin-card">
              <div className="admin-card__head">
                <strong>Image {index + 1}</strong>
                <div className="admin-kill__order">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Move image ${index + 1} earlier`}
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Move image ${index + 1} later`}
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    aria-label={`Remove image ${index + 1}`}
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="admin-photo-preview admin-photo-preview--contain">
                {img.src ? (
                  <img src={img.src} alt={img.caption || `Kill switch image ${index + 1}`} />
                ) : (
                  <span className="admin-photo-placeholder">
                    <ImageIcon size={18} />
                    <span>Enter an image URL or upload a file</span>
                  </span>
                )}
              </div>
              {!String(img.src || '').startsWith('data:') && (
                <Field label="Image URL" value={img.src} onChange={(v) => updateImage(index, { src: v })} />
              )}
              <Field label="Caption (optional)" value={img.caption} onChange={(v) => updateImage(index, { caption: v })} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PhotosPanel({ content, updateContent }) {
  const [targetKey, setTargetKey] = useState('fest');
  const [uploading, setUploading] = useState(false);

  const departments = content.departments || [];
  const festGallery = content.festGallery || [];
  const deptGalleries = content.deptGalleries || {};

  const activePhotos =
    targetKey === 'fest' ? festGallery : deptGalleries[targetKey] || [];

  const activeLabel =
    targetKey === 'fest'
      ? 'Main Pragnotsav gallery (Home page)'
      : `${departments.find((d) => d.id === targetKey)?.festName || targetKey} gallery`;

  function setActivePhotos(updater) {
    if (targetKey === 'fest') {
      updateContent('festGallery', (prev = []) => updater(prev));
      return;
    }
    updateContent('deptGalleries', (prev = {}) => ({
      ...prev,
      [targetKey]: updater(prev[targetKey] || []),
    }));
  }

  function addBlankPhoto() {
    setActivePhotos((prev) => [
      ...prev,
      {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        src: '',
        caption: '',
      },
    ]);
  }

  async function handleFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file, idx) => ({
          id: `photo-${Date.now()}-${idx}`,
          src: await readCompressedImage(file),
          caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        }))
      );
      setActivePhotos((prev) => [...prev, ...uploaded.filter((p) => p.src)]);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function updatePhoto(index, patch) {
    setActivePhotos((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function removePhoto(index) {
    if (!window.confirm('Remove this photo from gallery?')) return;
    setActivePhotos((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="admin-panel">
      <div className="admin-dept-switch" role="tablist" aria-label="Choose gallery">
        <button
          type="button"
          className={`pill-btn ${targetKey === 'fest' ? 'is-active' : ''}`}
          onClick={() => setTargetKey('fest')}
        >
          Home Gallery ({festGallery.length})
        </button>
        {departments.map((dept) => (
          <button
            key={dept.id}
            type="button"
            className={`pill-btn ${targetKey === dept.id ? 'is-active' : ''}`}
            onClick={() => setTargetKey(dept.id)}
          >
            {dept.deptCode} ({(deptGalleries[dept.id] || []).length})
          </button>
        ))}
      </div>

      <div className="admin-events-head">
        <h2 className="admin-section-title">
          {activeLabel} ({activePhotos.length})
        </h2>
        <div className="admin-photo-actions">
          <label className="btn btn--neon btn--sm admin-upload-btn">
            <Upload size={14} />
            <span>{uploading ? 'Processing…' : 'Upload photo(s)'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFilesSelected}
            />
          </label>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={addBlankPhoto}
          >
            <Plus size={14} />
            <span>Add photo URL</span>
          </button>
        </div>
      </div>

      <p className="admin-note">
        Upload images directly (compressed automatically in-browser) or paste an
        image path / HTTPS URL. Photos appear in the gallery grid and lightbox on
        the selected page.
      </p>

      {activePhotos.length === 0 ? (
        <p className="admin-empty">
          No photos added to this gallery yet. Upload an image file or click Add
          photo URL above.
        </p>
      ) : (
        <div className="admin-list admin-list--two">
          {activePhotos.map((photo, index) => (
            <div key={photo.id || index} className="admin-card">
              <div className="admin-card__head">
                <strong>Photo {index + 1}</strong>
                <button
                  type="button"
                  className="admin-icon-btn"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => removePhoto(index)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="admin-photo-preview">
                {photo.src ? (
                  <img src={photo.src} alt={photo.caption || `Gallery photo ${index + 1}`} />
                ) : (
                  <span className="admin-photo-placeholder">
                    <ImageIcon size={18} />
                    <span>Enter an image URL or upload a file</span>
                  </span>
                )}
              </div>

              <Field
                label="Caption"
                value={photo.caption}
                onChange={(v) => updatePhoto(index, { caption: v })}
              />
              <Field
                label="Image URL or path"
                value={photo.src}
                onChange={(v) => updatePhoto(index, { src: v })}
                hint="Supports https://..., /gallery/..., or uploaded image data"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SysAdminPage({ onExit }) {
  const {
    content,
    updateContent,
    resetContent,
    syncStatus,
    syncError,
    syncNow,
    remoteNeedsSeed,
  } = useContent();
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [tab, setTab] = useState('kill');
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    let active = true;
    getSysAdminSession().then(({ user: sessionUser }) => {
      if (!active) return;
      setUser(sessionUser);
      setCheckingSession(false);
    });
    const unsubscribe = onSysAdminAuthChange((nextUser) => {
      if (!active) return;
      setUser(nextUser);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // First sign-in after setup: push every piece of existing content to Supabase.
  const seededRef = useRef(false);
  useEffect(() => {
    if (!user || !remoteNeedsSeed || seededRef.current) return;
    if (syncStatus !== 'connected' && syncStatus !== 'synced') return;
    seededRef.current = true;
    syncNow();
  }, [user, remoteNeedsSeed, syncStatus, syncNow]);

  if (checkingSession) {
    return (
      <main className="admin-login">
        <div className="admin-login__card" role="status">
          <span className="admin-badge">Sys Admin</span>
          <p className="admin-login__sub">Verifying Sys Admin session...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <SysAdminLogin onLogin={(nextUser) => setUser(nextUser)} onExit={onExit} />;
  }

  async function handleLogout() {
    await signOutSysAdmin();
    setUser(null);
  }

  function handleReset() {
    if (!window.confirm('Reset all content to the default fest configuration?')) return;
    resetContent();
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2000);
  }

  function flashSaved() {
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1400);
  }

  const statusLabel = {
    connecting: 'Connecting…',
    connected: 'Connected',
    syncing: 'Saving…',
    synced: 'All changes saved',
    'setup-needed': 'Database setup needed',
    offline: 'Offline, saved locally',
    'local-only': 'Saved locally only',
  }[syncStatus] || 'Saved locally only';
  const statusTone =
    syncStatus === 'synced' || syncStatus === 'connected'
      ? 'ok'
      : syncStatus === 'connecting' || syncStatus === 'syncing'
        ? 'busy'
        : 'warn';

  const siteOff = Boolean(content.siteControl?.killSwitch);
  const activeItem = NAV_ITEMS.find((item) => item.id === tab) || NAV_ITEMS[0];

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header__inner">
          <div className="admin-header__brand">
            <strong>Pragnotsav 2K27</strong>
            <span className="admin-header__role">Sys Admin</span>
          </div>
          <div className="admin-header__actions">
            <span className={`admin-status admin-status--${statusTone}`} title={syncError || statusLabel}>
              <span className="admin-status__dot" aria-hidden="true" />
              {savedFlash && statusTone !== 'busy' ? 'Saved' : statusLabel}
            </span>
            <button type="button" className="btn btn--outline btn--sm" onClick={syncNow} title="Push everything to Supabase now">
              <Cloud size={15} />
              <span className="admin-hide-sm">Sync now</span>
            </button>
            <button type="button" className="btn btn--outline btn--sm" onClick={onExit} title="View website">
              <Eye size={15} />
              <span className="admin-hide-sm">View site</span>
            </button>
            <button type="button" className="btn btn--outline btn--sm" onClick={handleLogout} title="Log out">
              <LogOut size={15} />
              <span className="admin-hide-sm">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {siteOff && (
        <div className="admin-alert" role="status">
          <PowerOff size={16} aria-hidden="true" />
          <span>The website is off. Visitors see the kill switch screen.</span>
          {tab !== 'kill' && (
            <button type="button" className="admin-alert__link" onClick={() => setTab('kill')}>
              Manage
            </button>
          )}
        </div>
      )}

      <div className="admin-layout">
        <nav className="admin-nav" aria-label="Sys Admin sections">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="admin-nav__group">
              <span className="admin-nav__label">{group.label}</span>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav__item${tab === item.id ? ' is-active' : ''}`}
                  aria-current={tab === item.id ? 'page' : undefined}
                  onClick={() => setTab(item.id)}
                >
                  <span>{item.label}</span>
                  {item.id === 'kill' && (
                    <span className={`admin-nav__state ${siteOff ? 'is-off' : 'is-live'}`}>
                      {siteOff ? 'Off' : 'Live'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}

          <div className="admin-nav__group admin-nav__group--danger">
            <span className="admin-nav__label">Danger zone</span>
            <button type="button" className="admin-nav__item admin-nav__item--danger" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset to defaults</span>
            </button>
          </div>
        </nav>

        <main className="admin-main">
          <div className="admin-main__head">
            <span className="admin-main__kicker">{activeItem.group}</span>
            <h1 className="admin-main__title">{activeItem.label}</h1>
            <p className="admin-main__desc">{activeItem.desc}</p>
          </div>

          {syncError && (statusTone === 'warn') && (
            <p className="admin-error">Supabase: {syncError}</p>
          )}

          <div onInput={flashSaved} onChange={flashSaved}>
            {tab === 'kill' && <KillSwitchPanel content={content} updateContent={updateContent} />}
            {tab === 'fest' && <FestPanel content={content} updateContent={updateContent} />}
            {tab === 'departments' && (
              <DepartmentsPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'schedule' && (
              <SchedulePanel content={content} updateContent={updateContent} />
            )}
            {tab === 'experiences' && (
              <ExperiencesPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'sponsors' && (
              <SponsorsPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'photos' && (
              <PhotosPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'faq' && <FaqPanel content={content} updateContent={updateContent} />}
            {tab === 'rules' && <RulesPanel content={content} updateContent={updateContent} />}
            {tab === 'banners' && <BannersPanel content={content} updateContent={updateContent} />}
          </div>
        </main>
      </div>
    </div>
  );
}
