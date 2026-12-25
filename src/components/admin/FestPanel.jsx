import { countEvents } from '../../data/eventTimes';
import Field from './Field';

export default function FestPanel({ content, updateContent }) {
  const { meta, socials, departments } = content;
  const counted = { events: countEvents(departments), departments: departments.length };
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
        <Field label="Institution" value={meta.institution} onChange={(v) => setMeta('institution', v)} />
        <Field label="Principal" value={meta.principal} onChange={(v) => setMeta('principal', v)} hint="Shown in About ANITS on the home page" />
        <Field label="Location" value={meta.location} onChange={(v) => setMeta('location', v)} />
        <Field label="Contact email" value={meta.email} onChange={(v) => setMeta('email', v)} />
        <Field label="Instagram URL" value={socials.instagram} onChange={(v) => setSocial('instagram', v)} />
        <Field label="LinkedIn URL" value={socials.linkedin} onChange={(v) => setSocial('linkedin', v)} />
      </div>

      <h2 className="admin-section-title admin-section-title--spaced">
        Home page stats
      </h2>
      <p className="admin-note">
        Expected footfall and colleges are sample numbers for now. Change them
        to real values before launch. Events and Engineering Departments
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
                  value={counted[stat.id] ?? stat.value}
                  disabled={stat.id in counted}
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
            {stat.id in counted && (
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
