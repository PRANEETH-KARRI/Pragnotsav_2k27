import { Plus, Trash2 } from 'lucide-react';
import Field from './Field';

export default function FaqPanel({ content, updateContent }) {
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
