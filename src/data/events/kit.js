/*
 * What the event files of the departments are written with. The events are from the websites, posters
 * and files of the departments; one without a day, time or prize is still to be announced.
 */
import { BEFORE_FEST, LAUNCH } from '../eventTimes';

export const event = (title, details) => ({
  title,
  type: '',
  day: '',
  slot: '',
  venue: '',
  teamSize: '',
  fee: '',
  prize: '',
  format: '',
  rules: [],
  rounds: [],
  studentCoordinators: '',
  facultyCoordinators: '',
  registerUrl: '',
  websiteUrl: '',
  ...details,
});

// An event that is held completely before the fest
export const early = (title, date, time, details) =>
  event(title, { ...details, day: BEFORE_FEST, rounds: [{ name: '', date, time, venue: details.venue || '' }] });

// The flash mob of a department, the same for every fest
export const flashMob = (title, date, time, details) =>
  early(title, date, time, { type: LAUNCH, format: 'Banner launch and flash mob of the tech fest', ...details });

// The poster of an event, in public/assets/events with the size of its small copy, and the people it names
export const poster = (file, width, height, studentCoordinators = '', facultyCoordinators = '') => ({
  banner: { file, width, height },
  studentCoordinators,
  facultyCoordinators,
});

// An event of which only the name and the kind are published
export const contest = (title, format, details) => event(title, { type: TECH, format, ...details });

export const TECH = 'Technical';
export const NON_TECH = 'Non-technical';
export const DAY_1 = 'Day 01';
export const DAY_2 = 'Day 02';
export const BOTH = `${DAY_1} & ${DAY_2}`;
export const form = (id) => `https://docs.google.com/forms/d/e/${id}/viewform`;
