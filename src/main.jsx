import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ContentProvider } from './content/ContentContext';
import { fixAppSize } from './lib/installedApp';
import './styles/main.css';

// The fonts must not hold up the first picture: they load as if for printing, then count for the screen
const fonts = document.querySelector('link[data-fonts]');
if (fonts?.sheet) fonts.media = 'all';
else fonts?.addEventListener('load', () => (fonts.media = 'all'), { once: true });

fixAppSize();

// An update of the website removes the files of the page somebody has open. Load the new ones, once a minute at most
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('pragnotsav_reloaded'));
  if (Date.now() - last < 60000) return;
  event.preventDefault();
  sessionStorage.setItem('pragnotsav_reloaded', Date.now());
  window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ContentProvider>
      <App />
    </ContentProvider>
  </StrictMode>
);
