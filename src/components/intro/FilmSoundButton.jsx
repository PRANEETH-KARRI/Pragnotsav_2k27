import { Volume2, VolumeX } from 'lucide-react';

/* Mute, at the top right while a film plays: the intro and the flights of the sparrow. */
export default function FilmSoundButton({ on, onToggle }) {
  const words = on ? 'Mute' : 'Turn on sound';
  return (
    <button type="button" className="intro__skip film-sound sound-btn" onClick={onToggle} aria-label={words} title={words}>
      {on ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
    </button>
  );
}
