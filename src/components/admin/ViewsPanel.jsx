import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchViews } from '../../lib/supabaseClient';

const SHOWN_DAYS = 14;
const DAY = 24 * 60 * 60000;
const inIndia = (options) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', ...options });
const dayKey = (time) => inIndia({}).format(time); // 2027-01-07, the way the database names a day
const dayName = (time) =>
  new Date(time).toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', month: 'short', day: 'numeric' });
const inWords = (count) => count.toLocaleString('en-IN');

export default function ViewsPanel() {
  const [result, setResult] = useState(null);
  const load = useCallback(async () => {
    setResult(null);
    setResult(await fetchViews());
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (!result) return <p className="admin-empty" role="status">Loading the views…</p>;
  if (result.status === 'setup-needed') {
    return (
      <p className="admin-note">
        The view count is not set up in the database yet. Open the SQL Editor of Supabase once and run the file
        supabase/schema.sql of the project there. Views are counted from then on.
      </p>
    );
  }

  const byDay = new Map(result.days.map(({ day, views }) => [day, views]));
  const now = Date.now();
  const last = Array.from({ length: SHOWN_DAYS }, (_, back) => {
    const time = now - back * DAY;
    return { key: dayKey(time), name: back ? dayName(time) : 'Today', views: byDay.get(dayKey(time)) || 0 };
  });
  const sum = (days) => days.reduce((all, { views }) => all + views, 0);
  const most = Math.max(1, ...last.map(({ views }) => views));

  return (
    <div className="admin-panel">
      {result.status === 'error' ? (
        <p className="admin-error">The views could not be loaded: {result.error}</p>
      ) : (
        <>
          <dl className="admin-views">
            {[
              ['Today', last[0].views],
              ['Last 7 days', sum(last.slice(0, 7))],
              ['All views', sum(result.days)],
            ].map(([label, count]) => (
              <div key={label} className="admin-views__tile">
                <dt>{label}</dt>
                <dd>{inWords(count)}</dd>
              </div>
            ))}
          </dl>
          <div className="admin-events-head">
            <h2 className="admin-section-title">Views on each day</h2>
            <button type="button" className="btn btn--outline btn--sm" onClick={load}>
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>
          </div>
          <ol className="admin-views__days">
            {last.map(({ key, name, views }) => (
              <li key={key}>
                <span>{name}</span>
                <span className="admin-views__track" aria-hidden="true">
                  {views > 0 && <span className="admin-views__bar" style={{ width: `${(views / most) * 100}%` }} />}
                </span>
                <strong>{inWords(views)}</strong>
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="admin-note">
        One view is counted each time somebody opens the website in a new tab. Reloading that tab and Sys Admin are not
        counted. Only the number of each day is kept, nothing about the visitor.
      </p>
    </div>
  );
}
