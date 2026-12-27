/* global __FILM_MARKS__ -- made in vite.config.js */
import { mediaUrl } from './media';

/* What the recorded films (npm run film) have in common */

// Same rule as `tall` in campusScene.js
export const shapeOf = (w, h) => (w / h < (w <= 760 ? 1.05 : 0.85) ? 'tall' : 'wide');
export const filmFile = (name) => `/assets/film/${name}?v=${__FILM_MARKS__[name] || 0}`;
export const filmUrl = (name) => mediaUrl(filmFile(`${name}.mp4`));
export const savesData = () => Boolean(navigator.connection?.saveData); // then neither film nor 3D
export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
