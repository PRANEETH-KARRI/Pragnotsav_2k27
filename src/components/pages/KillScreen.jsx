import { useEffect } from 'react';
import { useContent } from '../../content/ContentContext';
import useMayBegin from '../../hooks/useMayBegin';
import { filmFile, filmUrl, savesData, shapeOf } from '../../lib/films';
import { siteNow } from '../../lib/siteClock';
import CountdownBar from '../home/CountdownBar';
import BeginButton from './BeginButton';
import LaunchFilm from './LaunchFilm';

const ASK_EVERY_MS = 60_000; // and up to as much again, so that visitors do not all ask at once
const GET_INTRO_MS = 75_000; // before the launch, spread over the half of it

/*
 * All that visitors get while the website is turned off: the name of the fest, or the
 * title written in Sys Admin, and a countdown. With a launch timer (opensAt) the countdown
 * is to the launch, and something moves in the dark behind it. App shows the website when
 * the time has come. With hideTime there is only the title, and no time.
 * With begin there is a button to open it, for the Sys Admin.
 */
export default function KillScreen({ name, targetIso, opensAt, hideTime, begin, theme }) {
  const { checkSiteControl } = useContent();
  const mayBegin = useMayBegin(begin);

  // Sys Admin may start, change or stop the timer while people wait here
  useEffect(() => {
    let timer = 0;
    const next = () => {
      timer = setTimeout(() => {
        if (!document.hidden) checkSiteControl();
        next();
      }, ASK_EVERY_MS * (1 + Math.random()));
    };
    next();
    return () => clearTimeout(timer);
  }, [checkSiteControl]);

  // The intro is here when the time has come
  useEffect(() => {
    if (!(opensAt || mayBegin) || savesData()) return undefined;
    let film = null;
    const timer = setTimeout(() => {
      const intro = `${shapeOf(window.innerWidth, window.innerHeight)}-${theme}`;
      new Image().src = filmFile(`${intro}.webp`);
      film = document.createElement('video');
      Object.assign(film, { muted: true, preload: 'auto', src: filmUrl(intro) });
    }, mayBegin ? 0 : opensAt - siteNow() - GET_INTRO_MS * (0.5 + Math.random() / 2));
    return () => {
      clearTimeout(timer);
      film?.removeAttribute('src');
      film?.load();
    };
  }, [opensAt, mayBegin, theme]);

  return (
    <main className={`kill-screen${opensAt ? ' is-launch' : ''}`} data-lenis-prevent aria-label={hideTime ? name : `Countdown to ${name}`}>
      {opensAt > 0 && <LaunchFilm key={theme} theme={theme} />}
      <h1 className="kill-screen__name">{name}</h1>
      {!hideTime && <CountdownBar targetIso={opensAt || targetIso} short={opensAt > 0} />}
      {mayBegin && <BeginButton />}
    </main>
  );
}
