import { contest, event } from './kit';

// The VINIRMITHI poster, with what each event is from its registration form
const spot = (title) => event(title, { type: 'Spot event' });
export const VINIRMITHI_EVENTS = [
  contest('Texplora', 'Paper presentation'),
  contest('Virtuoso', 'Poster presentation'),
  contest('CADClash', 'AutoCAD contest'),
  contest('Popsicle Ponte', 'Design a bridge out of popsicle sticks'),
  contest('Castellete', 'Build an arch in brickwork'),
  contest('Techniz', 'Technical quiz'),
  contest('Technova', 'Project expo'),
  spot('Technobuzz'),
  spot('Shutterbug'),
  spot('Indiana Cube'),
];
