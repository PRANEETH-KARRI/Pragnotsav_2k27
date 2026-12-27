import { useEffect, useRef, useState } from 'react';
import { Cloud, Eye, LogOut, PowerOff, RotateCcw } from 'lucide-react';
import { getSysAdminSession, onSysAdminAuthChange, signOutSysAdmin } from '../../lib/supabaseClient';
import { useContent } from '../../content/ContentContext';
import useSiteOff from '../../hooks/useSiteOff';
import BannersPanel from './BannersPanel';
import DepartmentsPanel from './DepartmentsPanel';
import FaqPanel from './FaqPanel';
import FestPanel from './FestPanel';
import KillSwitchPanel from './KillSwitchPanel';
import PhotosPanel from './PhotosPanel';
import RulesPanel from './RulesPanel';
import SchedulePanel from './SchedulePanel';
import SponsorsPanel from './SponsorsPanel';
import SysAdminLogin from './SysAdminLogin';
import ViewsPanel from './ViewsPanel';
import '../../styles/admin.css';

const NAV_GROUPS = [
  {
    label: 'Site',
    items: [
      { id: 'views', label: 'Website views', desc: 'How often the website is opened.' },
      { id: 'kill', label: 'Kill switch', desc: 'Take the public website offline, bring it back, or launch it with a timer.' },
    ],
  },
  {
    label: 'Fest',
    items: [
      { id: 'fest', label: 'Fest details', desc: 'Name, dates, venue, contact, social links and home page stats.' },
      { id: 'schedule', label: 'Schedule', desc: 'The ceremonies and sessions on each day, and before the fest.' },
    ],
  },
  {
    label: 'Departments',
    items: [
      { id: 'departments', label: 'Departments and events', desc: 'Each department fest, its people and its competitions.' },
      { id: 'sponsors', label: 'Sponsors', desc: 'The sponsors of each department fest, shown on its page.' },
    ],
  },
  {
    label: 'Media',
    items: [
      { id: 'photos', label: 'Photos and gallery', desc: 'The fest gallery and every department gallery.' },
    ],
  },
  {
    label: 'Information',
    items: [
      { id: 'faq', label: 'FAQ', desc: 'The questions and answers of the FAQ page.' },
      { id: 'rules', label: 'Rules and guide', desc: 'Participation steps and the general rules.' },
    ],
  },
  {
    label: 'Appearance',
    items: [
      { id: 'banners', label: 'Section banners', desc: 'Full-screen cards shown when moving between sections.' },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label }))
);

export default function SysAdminPage({ onExit }) {
  const {
    draft: content,
    updateContent,
    resetContent,
    syncStatus,
    syncError,
    syncNow,
    remoteNeedsSeed,
  } = useContent();
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [tab, setTab] = useState('views');
  const navRef = useRef(null);

  useEffect(() => {
    let active = true;
    getSysAdminSession().then(({ user: sessionUser }) => {
      if (!active) return;
      setUser(sessionUser);
      setCheckingSession(false);
    });
    const unsubscribe = onSysAdminAuthChange((nextUser) => {
      if (!active) return;
      setUser(nextUser);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const siteOff = useSiteOff(content.siteControl) !== 'on';

  // First sign-in after setup: push every piece of existing content to Supabase.
  const seededRef = useRef(false);
  useEffect(() => {
    if (!user || !remoteNeedsSeed || seededRef.current) return;
    if (syncStatus !== 'connected' && syncStatus !== 'synced') return;
    seededRef.current = true;
    syncNow();
  }, [user, remoteNeedsSeed, syncStatus, syncNow]);

  // Another section starts at its top, and on a phone its name comes into view in the row of sections
  useEffect(() => {
    window.scrollTo(0, 0);
    const nav = navRef.current;
    const item = nav?.querySelector('.is-active');
    if (item) nav.scrollLeft = item.offsetLeft - (nav.clientWidth - item.offsetWidth) / 2;
  }, [tab]);

  if (checkingSession) {
    return (
      <main className="admin-login">
        <div className="admin-login__card" role="status">
          <span className="admin-badge">Sys Admin</span>
          <p className="admin-login__sub">Verifying Sys Admin session...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <SysAdminLogin onLogin={(nextUser) => setUser(nextUser)} onExit={onExit} />;
  }

  async function handleLogout() {
    await signOutSysAdmin();
    setUser(null);
  }

  function handleReset() {
    if (!window.confirm('Reset everything on the live website? All changes made here are lost, with the photos and sponsors you added. This cannot be undone.')) return;
    resetContent();
  }

  const statusLabel = {
    connecting: 'Connecting…',
    connected: 'Connected',
    syncing: 'Saving…',
    synced: 'All changes saved',
    'setup-needed': 'Database setup needed',
    offline: 'Offline, saved locally',
    'local-only': 'Saved locally only',
  }[syncStatus] || 'Saved locally only';
  const statusTone =
    syncStatus === 'synced' || syncStatus === 'connected'
      ? 'ok'
      : syncStatus === 'connecting' || syncStatus === 'syncing'
        ? 'busy'
        : 'warn';

  const activeItem = NAV_ITEMS.find((item) => item.id === tab) || NAV_ITEMS[0];

  return (
    <div className="admin-page" data-lenis-prevent>
      <header className="admin-header">
        <div className="admin-header__inner">
          <div className="admin-header__brand">
            <strong>Pragnotsav 2K27</strong>
            <span className="admin-header__role">Sys Admin</span>
          </div>
          <div className="admin-header__actions">
            <span className={`admin-status admin-status--${statusTone}`} title={syncError || statusLabel}>
              <span className="admin-status__dot" aria-hidden="true" />
              {statusLabel}
            </span>
            <button type="button" className="btn btn--outline btn--sm" onClick={syncNow} title="Save everything to the website now">
              <Cloud size={15} />
              <span className="admin-hide-sm">Sync now</span>
            </button>
            <button type="button" className="btn btn--outline btn--sm" onClick={onExit} title="View website">
              <Eye size={15} />
              <span className="admin-hide-sm">View site</span>
            </button>
            <button type="button" className="btn btn--outline btn--sm" onClick={handleLogout} title="Log out">
              <LogOut size={15} />
              <span className="admin-hide-sm">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {siteOff && (
        <div className="admin-alert" role="status">
          <PowerOff size={16} aria-hidden="true" />
          <span>The website is off. Visitors see the kill switch screen.</span>
          {tab !== 'kill' && (
            <button type="button" className="admin-alert__link" onClick={() => setTab('kill')}>
              Manage
            </button>
          )}
        </div>
      )}

      <div className="admin-layout">
        <nav ref={navRef} className="admin-nav" aria-label="Sys Admin sections">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="admin-nav__group">
              <span className="admin-nav__label">{group.label}</span>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav__item${tab === item.id ? ' is-active' : ''}`}
                  aria-current={tab === item.id ? 'page' : undefined}
                  onClick={() => setTab(item.id)}
                >
                  <span>{item.label}</span>
                  {item.id === 'kill' && (
                    <span className={`admin-nav__state ${siteOff ? 'is-off' : 'is-live'}`}>
                      {siteOff ? 'Off' : 'Live'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}

          <div className="admin-nav__group admin-nav__group--danger">
            <span className="admin-nav__label">Danger zone</span>
            <button type="button" className="admin-nav__item admin-nav__item--danger" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset to defaults</span>
            </button>
          </div>
        </nav>

        <main className="admin-main">
          <div className="admin-main__head">
            <span className="admin-main__kicker">{activeItem.group}</span>
            <h1 className="admin-main__title">{activeItem.label}</h1>
            <p className="admin-main__desc">{activeItem.desc}</p>
          </div>

          {syncError && (statusTone === 'warn') && (
            <p className="admin-error">Supabase: {syncError}</p>
          )}

          <div>
            {tab === 'views' && <ViewsPanel />}
            {tab === 'kill' && <KillSwitchPanel content={content} updateContent={updateContent} />}
            {tab === 'fest' && <FestPanel content={content} updateContent={updateContent} />}
            {tab === 'departments' && (
              <DepartmentsPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'schedule' && (
              <SchedulePanel content={content} updateContent={updateContent} />
            )}
            {tab === 'sponsors' && (
              <SponsorsPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'photos' && (
              <PhotosPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'faq' && <FaqPanel content={content} updateContent={updateContent} />}
            {tab === 'rules' && <RulesPanel content={content} updateContent={updateContent} />}
            {tab === 'banners' && <BannersPanel content={content} updateContent={updateContent} />}
          </div>
        </main>
      </div>
    </div>
  );
}
