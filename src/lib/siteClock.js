/*
 * The launch has to come at the same moment for everybody, and the clock of a phone may be
 * minutes off. Every answer of the web server says what time it is there: readClock() asks
 * for it once, siteNow() is the right time from then on.
 */
const LET_IT_BE = 2500; // ms: the answer is no more exact than this

let ahead = 0;
let reading = null;

export const siteNow = () => Date.now() + ahead;

export function readClock() {
  reading ||= (async () => {
    try {
      const asked = performance.now();
      const answer = await fetch('/?clock', { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout?.(4000) });
      const there = Date.parse(answer.headers.get('date'));
      const off = there + 500 + (performance.now() - asked) / 2 - Date.now(); // it tells whole seconds
      if (Math.abs(off) > LET_IT_BE) ahead = off;
    } catch {
      reading = null; // no network: the clock of the device, until somebody asks again
    }
  })();
  return reading;
}
