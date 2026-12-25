import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

// The browser's own offer to install the site. It comes once, early, so it is kept from the start.
let offer = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  offer = event;
});

const runsAsApp = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/* Where the browser makes no offer (every iPhone), how to do it by hand */
function steps() {
  const ua = navigator.userAgent;
  // An iPad calls itself a Mac, but has a touch screen
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return 'Tap the Share button of your browser, then Add to Home Screen.';
  }
  if (/Android/.test(ua)) return 'Open the menu of your browser, then tap Install app or Add to Home screen.';
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return 'Open the File menu, then choose Add to Dock.';
  return 'Open this website in Chrome or Edge, then choose Install in the address bar or in the menu.';
}

/* Puts the website on the home screen as an app. Not shown inside the app itself. */
export default function InstallButton() {
  const [installed, setInstalled] = useState(runsAsApp);
  const [helpOpen, setHelpOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const onInstalled = () => {
      offer = null;
      setInstalled(true);
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  useEffect(() => {
    if (!helpOpen) return undefined;
    const onPointer = (event) => {
      if (!boxRef.current?.contains(event.target)) setHelpOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setHelpOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [helpOpen]);

  if (installed) return null;

  const install = () => {
    if (!offer) {
      setHelpOpen((open) => !open);
      return;
    }
    const now = offer;
    offer = null; // it can be used once
    now.prompt().catch(() => setHelpOpen(true));
  };

  return (
    <div className="install" ref={boxRef}>
      <button
        type="button"
        className="btn btn--dark-pill btn--sm planner-icon-btn"
        onClick={install}
        aria-label="Download the app"
        aria-expanded={helpOpen}
        title="Download the app"
      >
        <Download size={16} />
      </button>
      {helpOpen && (
        <div className="install__help" role="status">
          <strong>Get the Pragnotsav app</strong>
          <p>{steps()}</p>
          <p>If you opened this page inside WhatsApp or Instagram, open it in your browser first.</p>
        </div>
      )}
    </div>
  );
}
