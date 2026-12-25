import { Plus, Trash2 } from 'lucide-react';
import Field from './Field';

const RULE_ICON_OPTIONS = ['ticket', 'trophy', 'shield', 'award'];

export default function RulesPanel({ content, updateContent }) {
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
