/*
 * General rules that apply to every department fest.
 * Event-specific rules live with each event in festData.js and show on
 * the department pages. Edit this list to match the Student Council's
 * final rulebook.
 */

export const PARTICIPATION_STEPS = [
  {
    title: 'Pick your events',
    text: 'Browse the department fests and save your events to My Fest Planner, so that their times do not clash.',
  },
  {
    title: 'Register',
    text: 'Press Register on the page of the fest or beside the event. Where there is no button yet, registration is to be announced.',
  },
  {
    title: 'Check the day',
    text: 'Many events are held before the two days of the fest. The schedule shows the day of yours.',
  },
  {
    title: 'Report early',
    text: 'Reach the venue at least 30 minutes before your event with your college ID and your registration details.',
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
      'The entry fee is shown beside the event. Some fests have a pass for several events.',
      'Keep the confirmation of your registration and your pass, if the fest has one.',
      'On-spot registration, where a fest allows it, depends on the seats left.',
    ],
  },
  {
    id: 'competitions',
    title: 'Competitions',
    icon: 'trophy',
    rules: [
      'Teams must match the team size listed for the event.',
      'A participant cannot be in two teams for the same event.',
      'Some events have rounds before the fest. Those who qualify go on to the next round.',
      'Late teams may be disqualified at the coordinators’ discretion.',
      'Phones, the internet and AI tools may be used only as the rules of the event allow.',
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
      'Certificates are issued by the department that holds the event.',
      'The prize of an event is shown beside it where it is fixed.',
      'Winners are announced by the department that holds the event.',
      'Prize money is paid as per the organising committee’s process.',
    ],
  },
];
