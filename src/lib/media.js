/*
 * The films and the music are what a visit downloads most of, so they come from a second host:
 * Cloudflare Pages, which shows the folder public/ of this repository. Without an address
 * here they come from the website itself.
 *
 * Its address also has to be in media-src of vercel.json, or browsers do not load from it.
 */
const MEDIA_HOST = 'https://pragnotsav-media.pages.dev';

// Safari, and every browser on an iPhone, plays only from a server that sends a film in
// parts. Cloudflare Pages does not, so they stay with the website.
const needsParts = () => navigator.vendor.startsWith('Apple');

export const mediaUrl = (path) => (MEDIA_HOST && import.meta.env.PROD && !needsParts() ? MEDIA_HOST + path : path);

/* The same file on the website, for when the second host does not answer; '' if it is that already */
export const ownCopy = (src) => (MEDIA_HOST && src.startsWith(MEDIA_HOST) ? src.slice(MEDIA_HOST.length) : '');
