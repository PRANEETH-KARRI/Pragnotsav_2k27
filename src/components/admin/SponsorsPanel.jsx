import { useState } from 'react';
import AddButton from './AddButton';
import CardHead from './CardHead';
import DeptSwitch from './DeptSwitch';
import Field from './Field';

export default function SponsorsPanel({ content, updateContent }) {
  const { departments } = content;
  const [selectedId, setSelectedId] = useState(departments[0]?.id || '');
  const dept = departments.find((item) => item.id === selectedId) || departments[0];
  const tiers = [
    'Title Sponsor',
    'Platinum Partner',
    'Technology Partner',
    'Associate Partner',
    'Community Partner',
  ];
  const setSponsors = (change) =>
    updateContent('departments', (prev) =>
      prev.map((item) => (item.id === dept.id ? { ...item, sponsors: change(item.sponsors) } : item))
    );
  const setItem = (index, patch) =>
    setSponsors((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const addItem = () =>
    setSponsors((prev) => [
      ...prev,
      {
        id: `sponsor-${Date.now()}`,
        name: '',
        code: '',
        tier: 'Associate Partner',
        role: '',
        accent: dept.accent,
      },
    ]);
  const removeItem = (index) => setSponsors((prev) => prev.filter((_, i) => i !== index));

  if (!dept) return <p className="admin-empty">No departments found.</p>;

  return (
    <div className="admin-panel">
      <DeptSwitch departments={departments} selectedId={dept.id} onSelect={setSelectedId} />
      <p className="admin-note">
        Add confirmed partners only. They are shown on the page of this department. While
        the list is empty, its page says that they are to be announced.
      </p>
      <div className="admin-events-head">
        <h2 className="admin-section-title">Sponsors of {dept.festName}</h2>
        <AddButton label="Add sponsor" onAdd={addItem} />
      </div>
      <div className="admin-list">
        {dept.sponsors.map((sponsor, index) => (
          <div key={sponsor.id || index} className="admin-card">
            <CardHead title={`Sponsor ${index + 1}`} name={sponsor.name} onRemove={() => removeItem(index)} />
            <div className="admin-grid admin-grid--3">
              <Field label="Name" value={sponsor.name} onChange={(v) => setItem(index, { name: v })} />
              <Field label="Code" value={sponsor.code} onChange={(v) => setItem(index, { code: v })} hint="Two or three letters for its badge" />
              <label className="admin-field">
                <span className="admin-field__label">Tier</span>
                <select value={sponsor.tier || ''} onChange={(e) => setItem(index, { tier: e.target.value })}>
                  <option value="">No tier</option>
                  {tiers.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Accent color" value={sponsor.accent} onChange={(v) => setItem(index, { accent: v })} hint="Hex color, for example #22D3EE" />
            </div>
            <Field label="About the sponsor" value={sponsor.role} onChange={(v) => setItem(index, { role: v })} multiline rows={2} />
          </div>
        ))}
      </div>
    </div>
  );
}
