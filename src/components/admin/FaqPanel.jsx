import { Plus, Trash2 } from 'lucide-react';
import Field from './Field';

export default function FaqPanel({ content, updateContent }) {
  const { faqs } = content;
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
    </div>
  );
}
