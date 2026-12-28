import { Clock, ExternalLink, Power, PowerOff, Type } from 'lucide-react';
import useSiteOff, { opensAtOf } from '../../hooks/useSiteOff';
import Field from './Field';
import LaunchTimer from './LaunchTimer';

export default function KillSwitchPanel({ content, updateContent }) {
  const isOff = useSiteOff(content.siteControl) !== 'on';
  const opensAt = isOff ? opensAtOf(content.siteControl) : 0;
  const { title, hideTime = false, begin = false } = content.siteControl || {};
  const sees = hideTime ? 'only the title' : 'only the title and the countdown';
  const change = (part) => updateContent('siteControl', (prev = {}) => ({ ...prev, ...part }));
  const waitsForBegin = isOff && begin;
  const setControl = (killSwitch, opens = null) => change({ killSwitch, opensAt: opens, begin: waitsForBegin });

  function toggle() {
    if (!isOff && !window.confirm(`Turn the website off? Visitors will see ${sees} instead of it.`)) return;
    if (opensAt && !window.confirm('Open the website now, before the timer ends?')) return;
    change({ killSwitch: !isOff, opensAt: null, begin: false });
  }

  function toggleBegin() {
    if (waitsForBegin) {
      change({ begin: false });
      return;
    }
    if (!isOff && !window.confirm(`Turn the website off until Begin is pressed? Visitors will see ${sees} instead of it.`)) return;
    change({ begin: true, killSwitch: true, opensAt: opensAt ? content.siteControl.opensAt : null });
  }

  function stopTimer() {
    if (!window.confirm('Stop the timer? The website stays off until you turn it on.')) return;
    setControl(true);
  }

  return (
    <div className="admin-panel">
      <div className={`admin-kill ${isOff ? 'is-off' : 'is-live'}`}>
        <div className="admin-kill__status">
          <span className="admin-kill__dot" aria-hidden="true" />
          <div>
            <h2 className="admin-kill__title">
              {isOff ? 'Website is off' : 'Website is live'}
            </h2>
            <p className="admin-kill__desc">
              {waitsForBegin
                ? `Visitors see ${sees}. It opens when Begin is pressed${opensAt ? ', or when the launch timer ends' : ''}.`
                : opensAt
                  ? 'It opens by itself when the launch timer ends. Sys Admin stays available.'
                  : isOff
                    ? `Visitors see ${sees}. Sys Admin stays available.`
                    : 'Visitors see the full Pragnotsav 2K27 website.'}
            </p>
          </div>
        </div>
        <div className="admin-kill__actions">
          <button
            type="button"
            className={`btn btn--sm ${isOff ? 'btn--neon' : 'btn--crimson'}`}
            onClick={toggle}
            aria-pressed={isOff}
          >
            {isOff ? <Power size={15} /> : <PowerOff size={15} />}
            <span>{isOff ? 'Turn website back on' : 'Turn website off'}</span>
          </button>
          <a className="btn btn--outline btn--sm" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} />
            <span>Open website</span>
          </a>
        </div>
      </div>

      <div className="admin-kill admin-kill--title">
        <Field
          label="Title while the website is off"
          value={title}
          onChange={(text) => change({ title: text })}
          maxLength={60}
          placeholder={content.meta.name}
          hint={`Write any title, such as Banner Launch. Leave it empty to show ${content.meta.name}.`}
        />
        <div className="admin-kill__actions" role="group" aria-label="What visitors see while the website is off">
          {[[false, 'Title and time', Clock], [true, 'Only the title', Type]].map(([hide, label, Icon]) => (
            <button key={label} type="button" className={`btn btn--sm ${hide === hideTime ? 'btn--neon' : 'btn--outline'}`} aria-pressed={hide === hideTime} onClick={() => change({ hideTime: hide })}>
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="admin-kill">
        <div className="admin-kill__text">
          <h2 className="admin-kill__title" id="begin-title">Principal opens the website</h2>
          <p className="admin-kill__desc">
            Shows a Begin button on the website. Press it, and the website opens for everybody, with the intro.
            Only a device signed in to Sys Admin shows the button, so no visitor can press it: sign in on the
            device of the ceremony and press Open website above.
          </p>
        </div>
        <button type="button" role="switch" className="admin-switch" aria-checked={waitsForBegin} aria-labelledby="begin-title" onClick={toggleBegin}>
          <span className="admin-switch__track" aria-hidden="true" />
          <span>{waitsForBegin ? 'On' : 'Off'}</span>
        </button>
      </div>

      <LaunchTimer opensAt={opensAt} hideTime={hideTime} onStart={(iso) => setControl(true, iso)} onStop={stopTimer} />

      <p className="admin-note">
        Saved to Supabase automatically. Visitors get a change when they open or reload the site,
        or come back to its tab. Those who wait at this screen get it within two minutes.
      </p>
    </div>
  );
}
