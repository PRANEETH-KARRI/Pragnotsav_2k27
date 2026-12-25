import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { useContent } from '../content/ContentContext';

/*
 * The intro for Pragnotsav 2K27: the bird who brings the light. This overlay only
 * holds what sits on top of the film (see CampusStage):
 *
 *  1. While it loads: the Silver Jubilee crest in the sky the film starts in.
 *     Pure CSS motion, so it appears at once, in the light or dark of the device.
 *  2. The film: the sparrow scatters the crest. Three close looks at the college, then it
 *     comes out from behind the A of ANITS, hops round and stands on top, and flies over the
 *     ground, the open auditorium and the college, in under the blue canopy and into the
 *     hall, where its spark lights the deepam at the feet of Saraswati and the light spreads.
 *     That view simply becomes the home page.
 *
 * CampusStage also ends the wait when the film does not come. The Intro button on the home
 * page runs all of it again.
 */
export default function IntroCurtain({ rolling, soundOn, onToggleSound, onSkip }) {
  const { content } = useContent();
  const { meta } = content;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSkip]);

  return createPortal(
    <div
      className={`intro${rolling ? ' is-rolling' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.name} intro`}
    >
      <div className="intro__opening" aria-hidden="true">
        {['a', 'b', 'c', 'd', 'e'].map((name) => (
          <span key={name} className={`intro__cloud intro__cloud--${name}`} />
        ))}
        <span className="intro__crest" />
      </div>
      <button type="button" className="intro__skip intro__sound" onClick={onToggleSound}>
        {soundOn ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
        <span>{soundOn ? 'Turn off sound' : 'Turn on sound'}</span>
      </button>
      <button type="button" className="intro__skip" onClick={onSkip}>
        Skip intro
      </button>
    </div>,
    document.body
  );
}
