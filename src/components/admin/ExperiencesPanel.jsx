import { Plus, Trash2 } from 'lucide-react';
import Field from './Field';

export default function ExperiencesPanel({ content, updateContent }) {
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
