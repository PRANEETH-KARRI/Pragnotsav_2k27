import { useContent } from '../content/ContentContext';

export default function AboutSection() {
  const { content } = useContent();
  const { meta, departments } = content;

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
          {meta.principal && (
            <div className="principal-card">
              <span className="section-pill">Principal</span>
              <h3>{meta.principal}</h3>
              <p>
                Principal of {meta.institution}, host of {meta.name} and of the
                fests of all {departments.length} departments.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
