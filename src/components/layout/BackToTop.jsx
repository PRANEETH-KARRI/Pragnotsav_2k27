import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/* ready: the intro is over */
export default function BackToTop({ ready, lenisRef }) {
  const [scrolled, setScrolled] = useState(false);
  const visible = scrolled && ready;

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 720);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      className={`back-to-top${visible ? ' is-visible' : ''}`}
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  );
}
