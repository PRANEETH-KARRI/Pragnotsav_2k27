import { ExternalLink, Power, PowerOff } from 'lucide-react';
import useSiteOff, { opensAtOf } from '../../hooks/useSiteOff';
import Field from './Field';
import LaunchTimer from './LaunchTimer';

export default function KillSwitchPanel({ content, updateContent }) {
  const isOff = useSiteOff(content.siteControl) !== 'on';
  const opensAt = isOff ? opensAtOf(content.siteControl) : 0;
  const setControl = (killSwitch, opens = null) => updateContent('siteControl', (prev = {}) => ({ ...prev, killSwitch, opensAt: opens }));

  function toggle() {
    if (!isOff && !window.confirm('Turn the kill switch ON? Visitors will see only the Pragnotsav countdown instead of the website.')) return;
    if (opensAt && !window.confirm('Open the website now, before the timer ends?')) return;
    setControl(!isOff);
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
              {opensAt
                ? 'It opens by itself when the launch timer ends. Sys Admin stays available.'
                : isOff
                  ? 'Visitors see only the Pragnotsav countdown. Sys Admin stays available.'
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
          label="Title above the countdown"
          value={content.siteControl?.title}
          onChange={(title) => updateContent('siteControl', (prev = {}) => ({ ...prev, title }))}
          maxLength={60}
          placeholder={content.meta.name}
          hint={`Write any title, such as Banner Launch. Leave it empty to show ${content.meta.name}.`}
        />
      </div>

      <LaunchTimer opensAt={opensAt} onStart={(iso) => setControl(true, iso)} onStop={stopTimer} />

      <p className="admin-note">
        Saved to Supabase automatically. Visitors get a change when they open or reload the site,
        or come back to its tab. Those who wait at a countdown get it within two minutes.
      </p>
    </div>
  );
}
