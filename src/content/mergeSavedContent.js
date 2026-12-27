import { RENAMED_EVENTS } from '../data/events/renamed';
import { sortDepartmentsAsc } from './startingContent';

// What a department publishes itself, on its poster or website
const PUBLISHED = [
  'deptName',
  'hod',
  'studentCoordinators',
  'facultyCoordinators',
  'shortDesc',
  'venue',
  'email',
  'instagram',
  'registerUrl',
  'registerNote',
  'websiteUrl',
  'fromPoster',
];

// Texts that do not match the programme any more: a saved copy that has one gets the new text
const OLD_TEXTS = {
  homeStats: ['INR 6,00,000+', '"Competitions"'],
  faqs: ['INR 6,00,000+', 'Use the My Planner tool'],
  participationSteps: ['Browse the 9 department fests', 'or write to its desk.', 'your participant badge', 'with your badge and ID'],
  generalRules: ['Your participant badge is required', 'Late teams may be disqualified at the coordinators’ discretion.","Copied', 'Every participant who attends gets'],
};
const SAME_BY = { faqs: 'q', homeStats: 'id', participationSteps: 'title', generalRules: 'id' };
const NEW_TITLES = { 'Collect your badge': 'Check the day' };

// Events a department renamed, by the name a saved copy can still have
const OLD_EVENT_NAMES = ['Find the Culprit', ...Object.keys(RENAMED_EVENTS).map((key) => key.split('::')[1])];

/* What is saved, over what is in the code. Texts and events the code has newer win, see fromPoster */
export function mergeSavedContent(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const merged = { ...base };
  for (const key of Object.keys(base)) {
    if (key === 'meta' || key === 'socials' || key === 'siteControl') {
      if (saved[key] && typeof saved[key] === 'object') {
        merged[key] = { ...base[key], ...saved[key] };
      }
    } else if (key === 'departments' && Array.isArray(saved[key])) {
      const defaultsById = new Map(base.departments.map((d) => [d.id, d]));
      merged.departments = sortDepartmentsAsc(
        saved.departments.map((item) => {
          const def = defaultsById.get(item?.id);
          if (!def) return item;
          const next = { ...def, ...item };
          // The logos are files of the site, never saved data
          next.logo = def.logo;
          next.logoWide = def.logoWide;
          // The total prize money a department gave is kept in the code
          next.prizeTotal = def.prizeTotal;
          // The posters are files of the site too
          next.poster = def.poster;
          // A copy saved before the department published its details gets them once; from the
          // next save on, what Sys Admin keeps or removes counts
          if (def.fromPoster && item.fromPoster !== def.fromPoster) {
            for (const field of PUBLISHED) next[field] = def[field];
            const known = new Set([...def.events.map((ev) => ev.title), ...OLD_EVENT_NAMES]);
            // Events added in Sys Admin stay. One with nothing but a name came from a poster
            const added = (item.events || []).filter((ev) => !known.has(ev.title) && (ev.day || ev.slot || ev.format));
            next.events = [...def.events, ...added];
            const ours = new Set(def.sponsors.map((sponsor) => sponsor.id));
            next.sponsors = [...def.sponsors, ...(item.sponsors || []).filter((sponsor) => !ours.has(sponsor.id))];
          }
          return next;
        })
      );
    } else if (key === 'sectionCards' && saved[key] && typeof saved[key] === 'object') {
      const mergedCards = { ...base.sectionCards };
      for (const [id, card] of Object.entries(saved.sectionCards)) {
        // A card of a section that is gone from the site is left out
        if (base.sectionCards[id] && card && typeof card === 'object') {
          mergedCards[id] = { ...base.sectionCards[id], ...card };
          // The fest no longer calls itself the Silver Jubilee edition
          if (/silver jubilee/i.test(card.kicker)) mergedCards[id].kicker = base.sectionCards[id].kicker;
        }
      }
      merged.sectionCards = mergedCards;
    } else if (key === 'deptGalleries' && saved[key] && typeof saved[key] === 'object') {
      const mergedGalleries = { ...base.deptGalleries };
      for (const [deptId, list] of Object.entries(saved.deptGalleries)) {
        if (Array.isArray(list)) mergedGalleries[deptId] = list;
      }
      merged.deptGalleries = mergedGalleries;
    } else if (Array.isArray(base[key]) && Array.isArray(saved[key])) {
      const by = SAME_BY[key];
      merged[key] = by
        ? saved[key].map((item) => {
            const text = JSON.stringify(item);
            const name = NEW_TITLES[item[by]] || item[by];
            return (OLD_TEXTS[key].some((old) => text.includes(old)) && base[key].find((now) => now[by] === name)) || item;
          })
        : saved[key];
    }
  }
  return merged;
}
