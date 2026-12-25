import Field from './Field';

const BANNER_LABELS = {
  top: 'Home (top)',
  departments: 'Department fests',
  schedule: 'Schedule',
  rules: 'Rules',
  gallery: 'Gallery',
  sponsors: 'Sponsors',
  about: 'About',
  map: 'Campus map',
  faq: 'Questions and answers',
  planner: 'My Fest Planner',
};

export default function BannersPanel({ content, updateContent }) {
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
