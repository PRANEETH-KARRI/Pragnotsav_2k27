import { useCallback, useEffect, useRef, useState } from 'react';
import { createCampusSound, whenSoundIsAllowed } from '../campus/film/campusSound';

const SOUND_KEY = 'pragnotsav_2k27_sound'; // 'off' once the visitor turned it off, for this visit

/*
 * Music, wings, bell and chirps: on while the website is open, unless the visitor turns them
 * off. kind 'peeks': without the music, for the launch countdown.
 */
export default function useSiteSound(siteOpen, kind = '') {
  const soundRef = useRef(null);
  const [sound, setSound] = useState(null); // the player, while it is on
  const turnSoundOn = useCallback(() => {
    soundRef.current ||= createCampusSound({ withMusic: kind !== 'peeks' });
    const player = soundRef.current;
    if (import.meta.env.DEV) window.__sound = player;
    setSound(player);
    player.start().catch(() => setSound(null));
  }, [kind]);
  const turnSoundOff = useCallback(() => {
    soundRef.current?.stop();
    setSound(null);
  }, []);
  const toggleSound = () => {
    if (sound) turnSoundOff();
    else turnSoundOn();
    try {
      window.sessionStorage.setItem(SOUND_KEY, sound ? 'off' : 'on');
    } catch {
      // Ignore storage restrictions
    }
  };

  useEffect(() => {
    if (!siteOpen) return undefined;
    let wanted = !navigator.connection?.saveData;
    try {
      wanted &&= window.sessionStorage.getItem(SOUND_KEY) !== 'off';
    } catch {
      // Ignore storage restrictions
    }
    if (!wanted) return turnSoundOff;
    const stopWaiting = whenSoundIsAllowed(turnSoundOn);
    return () => {
      stopWaiting();
      turnSoundOff();
    };
  }, [siteOpen, turnSoundOn, turnSoundOff]);
  useEffect(
    () => () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    },
    []
  );

  return { sound, toggleSound };
}
