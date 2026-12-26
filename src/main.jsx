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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ContentProvider>
      <App />
    </ContentProvider>
  </StrictMode>
);
