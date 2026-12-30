/*
 * When an event takes place. Its day and slot are the ones at the fest; the day can be both
 * ('Day 01 & Day 02'). An event can also hold rounds before the fest
 * (rounds: [{ name, date: '2027-01-03', time, venue }]); then the one at the fest is its final
 * round. An event with the day BEFORE_FEST is not at the fest at all: its rounds are all there is.
 *
 * The schedule, the planner and the department pages all ask here, so they always agree.
 */
export const BEFORE_FEST = 'Before the fest';
// The kind of the flash mobs: only an event, without a fee or a prize
export const LAUNCH = 'Launch event';
export const NOT_FIXED = 'To be announced';

const PARTS_OF_DAY = { morning: 9 * 60, forenoon: 9 * 60, afternoon: 14 * 60, evening: 17 * 60 };

function timeToMinutes(text) {
  const words = String(text || '').toLowerCase();
  const match = words.match(/(\d{1,2}):(\d{2})\s*(am|pm)/);
  if (match) return ((parseInt(match[1], 10) % 12) + (match[3] === 'pm' ? 12 : 0)) * 60 + parseInt(match[2], 10);
  const part = Object.keys(PARTS_OF_DAY).find((name) => words.includes(name));
  return part ? PARTS_OF_DAY[part] : 0;
}

// A day without a time goes below the times of that day
const END_OF_DAY = 24 * 60 - 1;

const midnight = (date) => new Date(`${date}T00:00`);

export const onlyEarly = (ev) => ev.day === BEFORE_FEST;

/* The rounds before the fest, in order, those without a date last */
export function earlyRounds(ev) {
  const list = ev.rounds?.length ? ev.rounds : onlyEarly(ev) ? [{}] : [];
  // The one date of an event that is not at the fest is the event itself, not a round of it
  const single = onlyEarly(ev) && list.length === 1;
  return list
    .map((round, index) => {
      const day = round.date
        ? midnight(round.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
        : 'Date to be announced';
      return {
        name: round.name || (single ? '' : `Round ${index + 1}`),
        venue: round.venue || '',
        when: [day, round.time].filter(Boolean).join(', '),
        order: round.date ? midnight(round.date).getTime() / 60000 + (round.time ? timeToMinutes(round.time) : END_OF_DAY) : Number.MAX_SAFE_INTEGER,
      };
    })
    .sort((a, b) => a.order - b.order);
}

/* The same for something Pragnotsav itself holds before the fest: { date, time, title, venue } */
export function earlyItem(item) {
  const [{ when, order }] = earlyRounds({ day: BEFORE_FEST, rounds: [{ date: item.date, time: item.time }] });
  return { when: item.time ? when : `${when}, time to be announced`, order };
}

/* The day before the fest as 2027-01-06, the last one a round before it can have */
export function dayBefore(date) {
  const day = new Date(date);
  if (Number.isNaN(day.getTime())) return undefined;
  day.setDate(day.getDate() - 1);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

/* The days of the fest it is on, of the labels given */
const festDays = (ev, labels) => labels.filter((label) => ev.day?.includes(label));

/* Every tab it belongs under: before the fest, its days, or not fixed yet */
export function tabsOf(ev, labels) {
  const tabs = earlyRounds(ev).length ? [BEFORE_FEST] : [];
  if (onlyEarly(ev)) return tabs;
  const days = festDays(ev, labels);
  return [...tabs, ...(days.length ? days : [NOT_FIXED])];
}

/* The slot at the fest, in words */
export const festSlot = (ev) =>
  ev.slot || (ev.day ? `${ev.day}, time to be announced` : 'Day and time to be announced');

/* Its time alone, for a list that is already sorted by day; order puts the open ones last */
export function festTime(ev) {
  const time = ev.slot?.includes(',') ? ev.slot.split(',')[1].trim() : ev.slot;
  if (time) return { time, order: timeToMinutes(time) };
  return { time: ev.day ? 'Time to be announced' : 'Day and time to be announced', order: END_OF_DAY };
}

/* The events by the first date of each one, those without a date below; the same moment goes A to Z */
export function inDateOrder(events, labels) {
  const first = (ev) => {
    const [round] = earlyRounds(ev);
    if (round && round.order < Number.MAX_SAFE_INTEGER) return [0, round.order];
    const day = onlyEarly(ev) ? -1 : labels.findIndex((label) => ev.day?.includes(label));
    return day < 0 ? [labels.length + 1, 0] : [day + 1, festTime(ev).order];
  };
  return events
    .map((ev) => ({ ev, at: first(ev) }))
    .sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.ev.title.localeCompare(b.ev.title))
    .map(({ ev }) => ev);
}

/* The events of one day of the fest, by their time on it */
export const byFestTime = (a, b) => festTime(a).order - festTime(b).order || a.title.localeCompare(b.title);

export const venueOf = (ev, dept) => ev.venue || dept.venue;

export const countEvents = (departments) => departments.reduce((sum, dept) => sum + dept.events.length, 0);

/* The prize pool of a fest: the total its department gave, or else all the money its events name as prizes, '' while none does */
export function prizePool({ events, prizeTotal }) {
  if (prizeTotal) return prizeTotal;
  const money = events.flatMap((ev) => [...(ev.prize || '').matchAll(/(?:INR|Rs\.?|₹)\s*([\d,]+)/gi)].map((found) => Number(found[1].replace(/,/g, ''))));
  const sum = money.reduce((all, one) => all + one, 0);
  if (!sum) return '';
  return `${events.some((ev) => /up to/i.test(ev.prize || '')) ? 'Up to ' : ''}INR ${sum.toLocaleString('en-IN')}`;
}

/* '10 events · INR 60,000 prize pool' for the title slides */
export function eventsAndPrizes(dept) {
  const { length } = dept.events;
  const pool = prizePool(dept);
  if (!length && !pool) return 'Events and prizes to be announced';
  return `${length} ${length === 1 ? 'event' : 'events'} · ${pool ? `${pool} prize pool` : 'Prizes to be announced'}`;
}

export const earlyNote = (dates) =>
  `Some events are held before the fest, so check the date of each one. The fest days are ${dates.replace(' - ', ' and ')}.`;
