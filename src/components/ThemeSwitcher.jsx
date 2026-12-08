import { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';

const THEME_OPTIONS = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'system', label: 'System Default', shortLabel: 'System', icon: Monitor },
];

export default function ThemeSwitcher({ themeMode, onChangeTheme }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const current =
    THEME_OPTIONS.find((opt) => opt.id === themeMode) || THEME_OPTIONS[2];
  const ActiveIcon = current.icon;

  return (
    <div ref={wrapRef} className="theme-switcher">
      <button
        type="button"
        className="btn btn--outline btn--sm theme-switcher__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${current.label}`}
        title={`Theme: ${current.label}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <ActiveIcon size={16} />
      </button>

      {open && (
        <div className="theme-menu" role="menu" aria-label="Choose color theme">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = option.id === themeMode;
            return (
              <button
                key={option.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                className={`theme-menu__item ${isSelected ? 'is-active' : ''}`}
                onClick={() => {
                  onChangeTheme(option.id);
                  setOpen(false);
                }}
              >
                <span className="theme-menu__left">
                  <Icon size={15} />
                  <span>{option.label}</span>
                </span>
                {isSelected && <Check size={14} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
