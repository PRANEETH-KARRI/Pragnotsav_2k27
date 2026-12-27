import { useContent } from '../../content/ContentContext';
import { COLLEGE_PEOPLE } from '../../data/collegePeople';
import PersonCard from '../shared/PersonCard';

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
            <span className="section-pill">About ANITS</span>
            <h2 className="section-header__title">
              25 years of engineering at ANITS
            </h2>
            <p className="about-desc">
              <strong>{meta.institution}</strong> hosts{' '}
              <strong>{meta.name}</strong> from{' '}
              <strong>{meta.dates}</strong>. Orchestrated by {meta.organizer}{' '}
              alongside all {departments.length} departmental associations, the
              symposium bridges software engineering, silicon design, robotics,
              clean energy, chemical catalysis, and structural innovation.
            </p>
          </div>
          <div className="about-people">
            {people.map((person) => (
              <PersonCard key={person.role} person={person} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
