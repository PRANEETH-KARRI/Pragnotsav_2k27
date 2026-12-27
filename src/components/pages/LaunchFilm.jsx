import { useEffect, useRef } from 'react';
import useSiteSound from '../../hooks/useSiteSound';
import { PEEK_LONG, SHOTS, SOUNDS } from '../../data/film/peek';
import { filmUrl, prefersReduced, savesData, shapeOf } from '../../lib/films';
import { ownCopy } from '../../lib/media';
import FilmSoundButton from '../intro/FilmSoundButton';

const LATE = 0.4; // seconds: a sound that is this late is left out

/*
 * Behind the launch countdown: something is about in the dark. Steps, wings, a beak at the
 * edge of the screen, a feather; never the bird. The film goes round, and the sounds are
 * made in time with it. Without the film (less motion, saving data) there are the sounds.
 */
export default function LaunchFilm({ theme }) {
  const hostRef = useRef(null);
  const { sound, toggleSound } = useSiteSound(true, 'peeks');
  const soundRef = useRef(null);
  soundRef.current = sound;

  useEffect(() => {
    const host = hostRef.current;
    let film = null;
    let shape = '';
    const show = () => {
      const on = shapeOf(window.innerWidth, window.innerHeight);
      if (on === shape || prefersReduced() || savesData()) return;
      shape = on;
      film?.remove();
      film = document.createElement('video');
      Object.assign(film, { muted: true, loop: true, playsInline: true, disablePictureInPicture: true, preload: 'auto' });
      const mine = film;
      film.addEventListener('playing', () => mine.classList.add('is-on'), { once: true });
      film.addEventListener('error', () => {
        const own = ownCopy(mine.src);
        if (!own) return;
        mine.src = own;
        play();
      });
      film.src = filmUrl(`peek-${shape}-${theme}`);
      host.append(film);
      play();
    };
    const play = () => film?.play().catch(() => {}); // a phone that saves its battery waits for a tap
    show();

    const started = performance.now();
    const clock = () => (film && !film.paused ? film.currentTime : ((performance.now() - started) / 1000) % PEEK_LONG);
    let before = 0;
    const timer = setInterval(() => {
      const now = clock();
      const last = now < before ? -1 : before; // round again
      before = now;
      SOUNDS.forEach(([at, what, loud, where]) => {
        if (at > last && at <= now && now - at < LATE) soundRef.current?.peek(what, loud, where);
      });
      // Held at the side the next one comes from. It changes while the picture is empty.
      const next = SHOTS.find(({ to }) => to > now) || SHOTS[0];
      if (film) film.style.objectPosition = next.side === 'left' ? '0 50%' : '100% 50%';
    }, 40);
    const wake = () => film?.paused && !document.hidden && play();
    window.addEventListener('resize', show);
    window.addEventListener('pointerup', wake);
    document.addEventListener('visibilitychange', wake);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', show);
      window.removeEventListener('pointerup', wake);
      document.removeEventListener('visibilitychange', wake);
      film?.remove();
    };
  }, [theme]);

  return (
    <>
      <div ref={hostRef} className="launch-film" aria-hidden="true" />
      <FilmSoundButton on={Boolean(sound)} onToggle={toggleSound} />
    </>
  );
}
