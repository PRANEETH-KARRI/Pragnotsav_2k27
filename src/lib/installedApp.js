const inOwnWindow = window.matchMedia('(display-mode: standalone)');

/* Whether the website runs as the app a visitor downloaded, not in a browser tab */
export const runsAsApp = () => inOwnWindow.matches || navigator.standalone === true;

const stop = (event) => event.preventDefault();
let fixed = false;

/* The app keeps its size as others do: no zoom by pinch, double tap, wheel or keys */
function fixSize() {
  if (fixed || !runsAsApp()) return;
  fixed = true;
  document.documentElement.classList.add('is-app');
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) viewport.content += ', maximum-scale=1, user-scalable=no';
  document.addEventListener('gesturestart', stop); // iPhone
  window.addEventListener('wheel', (event) => event.ctrlKey && stop(event), { passive: false });
  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && ['+', '-', '=', '_', '0'].includes(event.key)) stop(event);
  });
}

/* In a browser tab zoom stays, until that tab becomes the app */
export function fixAppSize() {
  fixSize();
  inOwnWindow.addEventListener('change', fixSize);
}
