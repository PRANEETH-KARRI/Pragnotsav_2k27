import { announced, DAY_1, DAY_2, early, event, NON_TECH, TECH } from './kit';

// Names from the RADIAN poster, days and venues from radian2k27.vercel.app
export const RADIAN_EVENTS = [
  event('Twin Tech Hackathon', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 10:00 AM',
    venue: 'IT Programming Lab 1',
    teamSize: '1 - 2 Members',
  }),
  event('The Pixel War', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 11:30 AM',
    venue: 'IT Seminar Hall (G-405)',
    teamSize: '2 Members',
    format: 'UI and UX design',
  }),
  event('Mind Bucks', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, 01:30 PM',
    venue: 'IT Seminar Hall (G-405)',
    teamSize: '2 - 3 Members',
    format: 'Entrepreneurship: bid with a plan, then pitch a business model',
  }),
  event('Tech Tambola', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 03:00 PM',
    venue: 'AI Innovation Lab',
    teamSize: 'Individual',
  }),
  event('Trashique', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, 10:30 AM',
    venue: 'Campus Plaza',
    teamSize: '2 - 3 Members',
    format: 'Make something useful or beautiful out of waste',
  }),
  ...announced('Voxora', 'Innovision', 'Ink-Novate', 'Canvas Clash'),
  event('E-Sports Arena', { format: 'A gaming contest' }),
  early('Grand Flashmob', '2026-12-29', '01:00 PM onwards', {
    type: 'Launch event',
    venue: 'ANITS Open Auditorium',
    format: 'The launch of RADIAN 2K27',
    studentCoordinators: 'G. Harsha Vardhan, S. Rohika, B. Geethanjali',
  }),
];
