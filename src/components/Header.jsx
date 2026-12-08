import { useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, Menu, X } from 'lucide-react';
import ThemeSwitcher from './ThemeSwitcher';

const NAV_LINKS = [
  { id: 'departments', label: 'Fests' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'rules', label: 'Rules' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'sponsors', label: 'Sponsors' },
  { id: 'about', label: 'FAQ' },
];

export default function Header({
  savedCount,
  onOpenItinerary,
  onNavigateHomeSection,
  themeMode,
  onChangeTheme,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 60);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  function handleNavClick(e, sectionId) {
    e.preventDefault();
    setMobileOpen(false);
    onNavigateHomeSection(sectionId);
  }

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <a
          href="#top"
          className="brand-lockup"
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
        </nav>

        <div className="nav-actions">
          <ThemeSwitcher themeMode={themeMode} onChangeTheme={onChangeTheme} />
          <button
            type="button"
            className="btn btn--dark-pill btn--sm planner-icon-btn"
            onClick={onOpenItinerary}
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
