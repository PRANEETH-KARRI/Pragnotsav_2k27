import AddButton from './AddButton';
import CardHead from './CardHead';
import Field from './Field';

export default function FaqPanel({ content, updateContent }) {
  const { faqs } = content;
  const setFaq = (index, patch) =>
    updateContent('faqs', (prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  const addFaq = () => updateContent('faqs', (prev) => [...prev, { q: '', a: '' }]);
  const removeFaq = (index) => updateContent('faqs', (prev) => prev.filter((_, i) => i !== index));

  return (
    <div className="admin-panel">
      <div className="admin-events-head">
        <h2 className="admin-section-title">Questions ({faqs.length})</h2>
        <AddButton label="Add question" onAdd={addFaq} />
      </div>
      <div className="admin-list">
        {faqs.map((item, index) => (
          <div key={index} className="admin-card">
            <CardHead title={`Question ${index + 1}`} name={item.a && item.q} onRemove={() => removeFaq(index)} />
            <Field label="Question" value={item.q} onChange={(v) => setFaq(index, { q: v })} />
            <Field label="Answer" value={item.a} onChange={(v) => setFaq(index, { a: v })} multiline rows={3} />
          </div>
        ))}
      </div>
    </div>
  );
}
