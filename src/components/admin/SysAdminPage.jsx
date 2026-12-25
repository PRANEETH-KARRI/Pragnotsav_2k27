import { useEffect, useRef, useState } from 'react';
import { Cloud, Eye, LogOut, PowerOff, RotateCcw } from 'lucide-react';
import { getSysAdminSession, onSysAdminAuthChange, signOutSysAdmin } from '../../lib/supabaseClient';
import { useContent } from '../../content/ContentContext';
import BannersPanel from './BannersPanel';
import DepartmentsPanel from './DepartmentsPanel';
import ExperiencesPanel from './ExperiencesPanel';
import FaqPanel from './FaqPanel';
import FestPanel from './FestPanel';
import KillSwitchPanel from './KillSwitchPanel';
import PhotosPanel from './PhotosPanel';
import RulesPanel from './RulesPanel';
import SchedulePanel from './SchedulePanel';
import SponsorsPanel from './SponsorsPanel';
import SysAdminLogin from './SysAdminLogin';
import '../../styles/admin.css';

const NAV_GROUPS = [
  {
    label: 'Site',
    items: [
      { id: 'kill', label: 'Kill switch', desc: 'Take the public website offline, or bring it back.' },
    ],
  },
  {
    label: 'Fest',
    items: [
      { id: 'fest', label: 'Fest details', desc: 'Name, dates, venue, contact, social links and home page stats.' },
      { id: 'schedule', label: 'Schedule', desc: 'The day-by-day timeline of the fest.' },
      { id: 'experiences', label: 'Experiences', desc: 'The campus experiences strip on the home page.' },
    ],
  },
  {
    label: 'Departments',
    items: [
      { id: 'departments', label: 'Departments and events', desc: 'Each department fest, its people and its competitions.' },
    ],
  },
  {
    label: 'Media',
    items: [
      { id: 'photos', label: 'Photos and gallery', desc: 'The home gallery and every department gallery.' },
    ],
  },
  {
    label: 'Information',
    items: [
      { id: 'sponsors', label: 'Sponsors', desc: 'Partners shown in the sponsors section.' },
      { id: 'faq', label: 'FAQ and legacy', desc: 'Questions and answers, and the Silver Jubilee stats.' },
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
    content,
    updateContent,
    resetContent,
    syncStatus,
    syncError,
    syncNow,
    remoteNeedsSeed,
  } = useContent();
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [tab, setTab] = useState('kill');
  const [savedFlash, setSavedFlash] = useState(false);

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

  // First sign-in after setup: push every piece of existing content to Supabase.
  const seededRef = useRef(false);
  useEffect(() => {
    if (!user || !remoteNeedsSeed || seededRef.current) return;
    if (syncStatus !== 'connected' && syncStatus !== 'synced') return;
    seededRef.current = true;
    syncNow();
  }, [user, remoteNeedsSeed, syncStatus, syncNow]);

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
    if (!window.confirm('Reset all content to the default fest configuration?')) return;
    resetContent();
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2000);
  }

  function flashSaved() {
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1400);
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

  const siteOff = Boolean(content.siteControl?.killSwitch);
  const activeItem = NAV_ITEMS.find((item) => item.id === tab) || NAV_ITEMS[0];

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header__inner">
          <div className="admin-header__brand">
            <strong>Pragnotsav 2K27</strong>
            <span className="admin-header__role">Sys Admin</span>
          </div>
          <div className="admin-header__actions">
            <span className={`admin-status admin-status--${statusTone}`} title={syncError || statusLabel}>
              <span className="admin-status__dot" aria-hidden="true" />
              {savedFlash && statusTone !== 'busy' ? 'Saved' : statusLabel}
            </span>
            <button type="button" className="btn btn--outline btn--sm" onClick={syncNow} title="Push everything to Supabase now">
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
        <nav className="admin-nav" aria-label="Sys Admin sections">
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

          <div onInput={flashSaved} onChange={flashSaved}>
            {tab === 'kill' && <KillSwitchPanel content={content} updateContent={updateContent} />}
            {tab === 'fest' && <FestPanel content={content} updateContent={updateContent} />}
            {tab === 'departments' && (
              <DepartmentsPanel content={content} updateContent={updateContent} />
            )}
            {tab === 'schedule' && (
              <SchedulePanel content={content} updateContent={updateContent} />
            )}
            {tab === 'experiences' && (
              <ExperiencesPanel content={content} updateContent={updateContent} />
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
