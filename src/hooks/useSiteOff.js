import { useEffect, useState } from 'react';
import { readClock, siteNow } from '../lib/siteClock';

const LONG_AGO = 24 * 60 * 60 * 1000;

/* When the launch timer opens the website, in ms; 0 without a timer */
export const opensAtOf = (control) => (control?.killSwitch && Date.parse(control.opensAt)) || 0;

/*
 * Is the website off? 'on', 'off', or 'ask' for the moment it takes to learn the right time.
 * With a launch timer (siteControl.opensAt) it turns to 'on' by itself.
 */
export default function useSiteOff(control) {
  const off = Boolean(control?.killSwitch);
  const opensAt = opensAtOf(control);
  const [clockRead, setClockRead] = useState(false);
  const [, look] = useState(0);

  let state = 'on';
  if (off && !opensAt) state = 'off';
  else if (off && Date.now() < opensAt + LONG_AGO) state = clockRead ? (siteNow() < opensAt ? 'off' : 'on') : 'ask';

  const waiting = opensAt > 0 && state !== 'on';
  useEffect(() => {
    if (!waiting) return undefined;
    let gone = false;
    readClock().then(() => !gone && setClockRead(true));
    const timer = setInterval(() => siteNow() >= opensAt && look((n) => n + 1), 200);
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, [waiting, opensAt]);

  return state;
}
