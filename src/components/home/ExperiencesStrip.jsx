import { useContent } from '../../content/ContentContext';
import TiltedCard from '../TiltedCard';

export default function ExperiencesStrip() {
  const { content } = useContent();
  const { experiences } = content;

  return (
    <section className="experiences-strip">
      <div className="container experiences-grid">
        {experiences.map((exp) => (
          <TiltedCard
            key={exp.id}
            className="experience-card"
            style={{ '--exp-accent': exp.accent }}
          >
            <div className="experience-card__meta">
              <span>{exp.meta}</span>
            </div>
            <h3>{exp.title}</h3>
            <p>{exp.desc}</p>
          </TiltedCard>
        ))}
      </div>
    </section>
  );
}
