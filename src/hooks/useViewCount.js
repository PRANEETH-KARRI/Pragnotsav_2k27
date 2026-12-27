import { useEffect } from 'react';
import { countView } from '../lib/liveContent';

const VIEW_KEY = 'pragnotsav_2k27_view_counted';

/* One view for each tab the website is opened in, on the real website only */
export default function useViewCount(siteOpen) {
  useEffect(() => {
    if (!siteOpen || !import.meta.env.PROD) return;
    try {
      if (window.sessionStorage.getItem(VIEW_KEY)) return;
      window.sessionStorage.setItem(VIEW_KEY, 'yes');
    } catch {
      return; // without it every reload would count
    }
    countView();
  }, [siteOpen]);
}
