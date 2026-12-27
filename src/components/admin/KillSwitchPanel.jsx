import { ExternalLink, Power, PowerOff } from 'lucide-react';

export default function KillSwitchPanel({ content, updateContent }) {
  const isOff = Boolean(content.siteControl?.killSwitch);
  const setKillSwitch = (killSwitch) => updateContent('siteControl', (prev = {}) => ({ ...prev, killSwitch }));

  function toggle() {
    if (!isOff && !window.confirm('Turn the kill switch ON? Visitors will see only the Pragnotsav countdown instead of the website.')) return;
    setKillSwitch(!isOff);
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
              {isOff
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

      <p className="admin-note">
        Saved to Supabase automatically. Visitors get the change when they open or reload the
        site, or come back to its tab.
      </p>
    </div>
  );
}
