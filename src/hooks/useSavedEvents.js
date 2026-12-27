import { useEffect, useState } from 'react';
import { RENAMED_EVENTS } from '../data/events/renamed';

const SAVED_EVENTS_KEY = 'pragnotsav_2k27_saved_events';

function loadSavedEvents() {
  try {
    const raw = window.localStorage.getItem(SAVED_EVENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item?.key === 'string')
      .map((item) => {
        const title = RENAMED_EVENTS[item.key];
        return title ? { ...item, key: `${item.key.split('::')[0]}::${title}`, title } : item;
      });
  } catch {
    return [];
  }
}

/* The events in the planner of the visitor, kept in this browser */
export default function useSavedEvents() {
  const [savedEvents, setSavedEvents] = useState(loadSavedEvents);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(savedEvents));
    } catch {
      // Ignore storage restrictions
    }
  }, [savedEvents]);

  function toggleSavedEvent(eventItem) {
    setSavedEvents((prev) => {
      const exists = prev.some((item) => item.key === eventItem.key);
      if (exists) {
        return prev.filter((item) => item.key !== eventItem.key);
      }
      return [...prev, eventItem];
    });
  }

  const removeSavedEvent = (key) => setSavedEvents((prev) => prev.filter((item) => item.key !== key));
  const clearSavedEvents = () => setSavedEvents([]);

  return { savedEvents, toggleSavedEvent, removeSavedEvent, clearSavedEvents };
}
