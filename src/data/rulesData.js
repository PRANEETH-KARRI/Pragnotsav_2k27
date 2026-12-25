/*
 * General rules that apply to every department fest.
 * Event-specific rules live with each event in festData.js and show on
 * the department pages. Edit this list to match the Student Council's
 * final rulebook.
 */

export const PARTICIPATION_STEPS = [
  {
    title: 'Pick your events',
    text: 'Browse the 9 department fests and save events to My Planner so time slots do not clash.',
  },
  {
    title: 'Register',
    text: "Press Register on the page of the fest or beside its event, or write to its desk.",
  },
  {
    title: 'Collect your badge',
    text: 'Show your college ID at the registration desk on Day 01 to collect your participant badge.',
  },
  {
    title: 'Report early',
    text: 'Reach the venue at least 30 minutes before your slot with your badge and ID.',
  },
];

/* The page of the college's Anti-Ragging Committee */
export const RAGGING_REPORT = 'https://anits.org/antiragging';

export const GENERAL_RULES = [
  {
    id: 'entry',
    title: 'Registration & Entry',
    icon: 'ticket',
    rules: [
      'Carry a valid college ID card at all times on campus.',
      'Your participant badge is required to enter competition venues.',
      'On-spot registration depends on seat availability for each event.',
    ],
  },
  {
    id: 'competitions',
    title: 'Competitions',
    icon: 'trophy',
    rules: [
      'Teams must match the team size listed for the event.',
      'A participant cannot be in two teams for the same event.',
      'Late teams may be disqualified at the coordinators’ discretion.',
      'Copied or pre-built work, unless the event allows it, leads to disqualification.',
      'Judges’ and coordinators’ decisions are final.',
    ],
  },
  {
    id: 'conduct',
    title: 'Conduct on Campus',
    icon: 'shield',
    rules: [
      'Treat volunteers, judges and fellow participants with respect.',
      'Ragging, harassment or misconduct leads to removal from the fest.',
      'Smoking, alcohol and prohibited substances are not allowed on campus.',
      'You are responsible for your own belongings and equipment.',
    ],
  },
  {
    id: 'awards',
    title: 'Certificates & Prizes',
    icon: 'award',
    rules: [
      'Every participant who attends gets a participation certificate.',
      'Winners are announced at the Day 02 valedictory ceremony.',
      'Prize money is paid as per the organising committee’s process.',
    ],
  },
];
