import { useContent } from '../content/ContentContext';
import { COLLEGE_PEOPLE } from '../data/collegePeople';

export default function AboutSection() {
  const { content } = useContent();
  const { meta, departments } = content;
  const people = COLLEGE_PEOPLE.map((person) =>
    person.role === 'Principal' && person.name !== meta.principal ? { role: person.role, name: meta.principal } : person
  ).filter(({ name }) => name);

  return (
    <section id="about" className="section section--surface">
      <div className="container">
        <div className="about-grid">
          <div className="about-legacy">
            <span className="section-pill">Silver Jubilee legacy</span>
            <h2 className="section-header__title">
              25 years of engineering at ANITS
            </h2>
            <p className="about-desc">
              Celebrating its Silver Jubilee milestone,{' '}
              <strong>{meta.institution}</strong> hosts{' '}
              <strong>{meta.name}</strong> from{' '}
              <strong>{meta.dates}</strong>. Orchestrated by {meta.organizer}{' '}
              alongside all {departments.length} departmental associations, the
              symposium bridges software engineering, silicon design, robotics,
              clean energy, chemical catalysis, and structural innovation.
            </p>
          </div>
          <div className="about-people">
            {people.map(({ role, name, photo, about }) => (
              <div key={role} className="principal-card">
                {photo && (
                  <img className="principal-card__photo" src={photo} alt={name} width="320" height="320" loading="lazy" decoding="async" />
                )}
                <div className="principal-card__name">
                  <span className="section-pill">{role}</span>
                  <h3>{name}</h3>
                </div>
                {about && <p>{about}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
