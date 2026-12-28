import { useState } from 'react';
import { Clock, Timer, TimerOff } from 'lucide-react';
import { readClock, siteNow } from '../../lib/siteClock';
import CountdownBar from '../home/CountdownBar';

const QUICK = [5, 10, 15]; // minutes
const FIELDS = [
  ['hours', 'Hours', 99],
  ['minutes', 'Minutes', 59],
  ['seconds', 'Seconds', 59],
];

const clockTime = (at) => new Date(at).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit', second: '2-digit' });
const inWords = (ms) => {
  const all = Math.round(ms / 1000);
  const parts = [[Math.floor(all / 3600), 'hour'], [Math.floor(all / 60) % 60, 'minute'], [all % 60, 'second']];
  return parts.filter(([n]) => n).map(([n, word]) => `${n} ${word}${n === 1 ? '' : 's'}`).join(' ');
};
// The next time the clock shows hh:mm: today, or tomorrow when it is over for today
const nextTime = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  const at = new Date(siteNow());
  at.setHours(hours, minutes, 0, 0);
  if (at.getTime() <= siteNow()) at.setDate(at.getDate() + 1);
  return at.getTime();
};

/*
 * Launches the website: visitors see a countdown until then, and it opens by itself.
 * For so long (hours, minutes, seconds), or until a time on the clock.
 * onStart(iso) sets when, onStop() takes it away. With hideTime visitors do not see the time.
 */
export default function LaunchTimer({ opensAt, hideTime, onStart, onStop }) {
  const [long, setLong] = useState({ hours: '', minutes: '', seconds: '' });
  const [time, setTime] = useState('');
  const longMs = (Number(long.hours) * 3600 + Number(long.minutes) * 60 + Number(long.seconds)) * 1000;

  async function start(whenOpens) {
    await readClock();
    const at = whenOpens();
    if (!window.confirm(`Start the launch timer? The website opens by itself in ${inWords(at - siteNow())}, at ${clockTime(at)}. Until then visitors see ${hideTime ? 'only the title' : 'the title and the countdown'}.`)) return;
    onStart(new Date(whenOpens()).toISOString()); // from now, not from when the question came up
  }
  const startFor = (ms) => start(() => siteNow() + ms);

  if (opensAt) {
    return (
      <div className="admin-kill admin-launch">
        <div>
          <h2 className="admin-kill__title">Launch timer</h2>
          <p className="admin-kill__desc">The website opens by itself at {clockTime(opensAt)}. {hideTime ? 'Visitors see only the title, not this time' : 'Visitors see this countdown'}, with the teaser behind it.</p>
        </div>
        <CountdownBar targetIso={opensAt} short />
        <button type="button" className="btn btn--outline btn--sm" onClick={onStop}>
          <TimerOff size={15} />
          <span>Stop the timer</span>
        </button>
      </div>
    );
  }

  return (
    <div className="admin-kill admin-launch">
      <div>
        <h2 className="admin-kill__title">Launch timer</h2>
        <p className="admin-kill__desc">Visitors see {hideTime ? 'the title' : 'the countdown'} and a teaser of the bird. {hideTime ? 'When the time is over' : 'At zero'} the website opens by itself, with the intro.</p>
      </div>
      <div className="admin-kill__actions">
        {QUICK.map((minutes) => (
          <button key={minutes} type="button" className="btn btn--outline btn--sm" onClick={() => startFor(minutes * 60_000)}>
            <Timer size={15} />
            <span>{minutes} minutes</span>
          </button>
        ))}
      </div>
      <form
        className="admin-launch__own"
        onSubmit={(event) => {
          event.preventDefault();
          startFor(longMs);
        }}
      >
        {FIELDS.map(([key, label, max]) => (
          <label key={key} className="admin-field">
            <span className="admin-field__label">{label}</span>
            <input type="number" inputMode="numeric" min="0" max={max} step="1" placeholder="0" value={long[key]} onChange={(event) => setLong((prev) => ({ ...prev, [key]: event.target.value }))} />
          </label>
        ))}
        <button type="submit" className="btn btn--neon btn--sm" disabled={!(longMs > 0)}>
          <Timer size={15} />
          <span>Start for this long</span>
        </button>
      </form>
      <form
        className="admin-launch__own"
        onSubmit={(event) => {
          event.preventDefault();
          start(() => nextTime(time));
        }}
      >
        <label className="admin-field">
          <span className="admin-field__label">Until this time on the clock</span>
          <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </label>
        <button type="submit" className="btn btn--neon btn--sm" disabled={!time}>
          <Clock size={15} />
          <span>Start until this time</span>
        </button>
      </form>
    </div>
  );
}
