import { BOTH, contest, DAY_2 } from './kit';

// The CHEM FLARE poster and the file of the department
const CHEMICAL_VENUE = 'Chemical Engineering Department';
export const CHEMFLARE_EVENTS = [
  contest('Resonate', 'Paper presentation', {
    day: BOTH,
    slot: 'Day 01 & Day 02, 09:30 AM to 12:30 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '3 Members',
    prize: 'INR 4,500 prize pool',
    rules: ['A presentation takes 10 minutes at most.'],
  }),
  contest('Re-Vibe', 'Poster presentation', {
    day: BOTH,
    slot: 'Day 01 & Day 02, 01:00 PM to 03:30 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '3 Members',
    prize: 'INR 4,500 prize pool',
    rules: ['A presentation takes 5 to 10 minutes.'],
  }),
  contest('Reflux', 'Model expo', {
    day: BOTH,
    slot: 'Day 01 & Day 02, 09:00 AM to 03:00 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '2 - 4 Members',
    prize: 'INR 4,500 prize pool',
    rules: ['Working models only.'],
  }),
  contest('Reminisce', 'Crosswords'),
  contest('Resolve', 'Technical quiz', {
    day: DAY_2,
    slot: 'Day 02, 10:30 AM to 12:30 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '3 Members',
    prize: 'INR 6,500 prize pool',
    rules: ['Mobile phones are not allowed.'],
  }),
];
