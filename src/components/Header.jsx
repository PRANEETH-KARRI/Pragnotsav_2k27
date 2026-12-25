import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Menu, Volume2, VolumeX, X } from 'lucide-react';
import InstallButton from './InstallButton';
import ThemeSwitcher from './ThemeSwitcher';

const NAV_LINKS = [
  { id: 'departments', label: 'Fests' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'rules', label: 'Rules' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'sponsors', label: 'Sponsors' },
  { id: '/map', label: 'Map' }, // a page of its own
];

export default function Header({
  savedCount,
  onOpenPlanner,
  onNavigateHomeSection,
  onOpenMap,
  themeMode,
  onChangeTheme,
  soundOn,
  onToggleSound,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const progressRef = useRef(null);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 60);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  function handleNavClick(e, sectionId) {
    e.preventDefault();
    setMobileOpen(false);
    if (sectionId === '/map') onOpenMap();
    else onNavigateHomeSection(sectionId);
  }

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <a
          href="#top"
          className="brand-lockup"
          data-flight="home"
          aria-label="Pragnotsav 2K27 Home"
          onClick={(e) => handleNavClick(e, 'top')}
        >
          <img
            src="/assets/pragnotsav-wordmark.png"
            alt="Pragnotsav Celebrating Knowledge"
            className="brand-lockup__logo"
          />
        </a>

        <nav className={`site-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleNavClick(e, link.id)}
            >
              {link.label}
            </a>
          ))}
          <span className="scroll-progress" ref={progressRef} aria-hidden="true" />
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`btn btn--dark-pill btn--sm planner-icon-btn sound-btn${soundOn ? ' is-on' : ''}`}
            onClick={onToggleSound}
            aria-label={soundOn ? 'Turn off sound' : 'Turn on sound'}
            title={soundOn ? 'Turn off sound' : 'Turn on sound'}
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <ThemeSwitcher themeMode={themeMode} onChangeTheme={onChangeTheme} />
          <button
            type="button"
            className="btn btn--dark-pill btn--sm planner-icon-btn"
            onClick={onOpenPlanner}
            aria-label={`My Planner, ${savedCount} saved`}
            title={`My Planner (${savedCount})`}
          >
            <Bookmark size={16} />
            {savedCount > 0 && (
              <span className="planner-icon-btn__count" aria-hidden="true">
                {savedCount}
              </span>
            )}
          </button>
          <InstallButton />
          <a
            href="#departments"
            className="btn btn--fest-cta btn--sm header-explore-btn"
            onClick={(e) => handleNavClick(e, 'departments')}
          >
            <span>Explore Fests</span>
            <span className="nav-keycap" aria-hidden="true">9</span>
            <ArrowUpRight size={15} />
          </a>
          <button
            type="button"
            className="mobile-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
}
