import { BOTH, DAY_1, DAY_2, early, event, NON_TECH, TECH } from './kit';

// The file of the department
export const ARC_EVENTS = [
  early('Ampere Arena', '2026-12-22', '10:00 AM to 03:00 PM', {
    type: TECH,
    prize: '1st INR 2,000, 2nd INR 1,500, 3rd INR 1,000',
    format: 'The pre-fest hackathon: new ideas and solutions for problems of the real world',
  }),
  event('Project Expo', {
    type: TECH,
    day: BOTH,
    prize: '1st INR 3,000, 2nd INR 2,000, 3rd INR 1,500',
    format: 'Projects, working models and technical ideas, demonstrated and explained',
  }),
  event('Paper Presentation', {
    type: TECH,
    day: DAY_1,
    teamSize: '2 Members',
    prize: '1st INR 4,000, 2nd INR 3,000, 3rd INR 2,000',
    format: 'Technical ideas and concepts presented with PowerPoint, then evaluated',
    rules: ['Each prize is for the team of two, half of it for each member.'],
  }),
  event('Ensemble', {
    type: TECH,
    day: DAY_1,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'The organizers show how a craft is made, then the participants make the same one',
    rules: ['Watch the demonstration carefully.', 'The organizers provide the materials.'],
  }),
  event('Poster Presentation', {
    type: TECH,
    day: DAY_1,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'New ideas, technical concepts and research topics, shown and explained on a poster',
  }),
  event('Technical Quiz', {
    type: TECH,
    day: DAY_2,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'A quiz of technical knowledge, logical thinking and problem solving',
  }),
  event('Trouble Shooting', {
    type: TECH,
    day: DAY_2,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'Find and solve technical problems of electrical systems',
  }),
  event('Circuit Debugging', {
    type: TECH,
    day: DAY_2,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'Find the errors in electrical and electronic circuits and correct them',
  }),
  event('Treasure Hunt', {
    type: NON_TECH,
    day: DAY_2,
    prize: 'Winner INR 1,500',
    format: 'Teams solve clues and complete challenges to find the treasure',
  }),
  event('Artistic Event', {
    type: NON_TECH,
    prize: '1st INR 2,000, 2nd INR 1,000',
    format: 'Artistic talent, creativity and imagination, expressed through art',
  }),
];
