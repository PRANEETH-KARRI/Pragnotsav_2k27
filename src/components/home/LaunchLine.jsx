import { CalendarDays } from 'lucide-react';
import { useContent } from '../../content/ContentContext';
import { earlyItem, notOver } from '../../data/eventTimes';

/* What Pragnotsav holds before the fest, over the numbers. Each one leaves when its day is over */
export default function LaunchLine() {
  const { beforeFest } = useContent().content;
  const coming = beforeFest
    .filter((item) => item.title && notOver(item.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!coming.length) return null;

  return (
    <section className="stats-band launch-line" aria-label="Before the fest">
      <div className="container">
        {coming.map((item) => (
          <div key={`${item.date}::${item.title}`} className="launch-line__item">
            <CalendarDays size={20} aria-hidden="true" />
            <strong>{item.title}</strong>
            <span>
              {earlyItem(item).when}. {item.venue || 'Venue to be announced'}.
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
