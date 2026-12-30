import { contest, event } from './kit';

// The VINIRMITHI poster, with what each event is from its registration form and the coordinators from
// the schedule of the department
const by = (studentCoordinators, facultyCoordinators) => ({ studentCoordinators, facultyCoordinators });
const spot = (title, format, people) => event(title, { type: 'Spot event', format, ...people });
export const VINIRMITHI_EVENTS = [
  contest('Texplora', 'Paper presentation', by('K. Harsha Vardhan, D. Vimala, P. Hema Prasad', 'Dr. J. Vikranth, Dr. P. V. R. K. Reddy')),
  contest('Virtuoso', 'Poster presentation', by('D. Bhagya Laxmi, K. Jagruthi', 'Dr. T. Kiran Kumar')),
  contest('CADClash', 'AutoCAD contest', by('N. Rishitha, A. Pavan Kumar, M. Sravani, M. Rohith', 'Mrs. T. Sravani')),
  contest(
    'Popsicle Ponte',
    'Design a bridge out of popsicle sticks',
    by('B. Bhanu Prasad, E. Tejaswini, P. Pavan, M. Nikitha', 'Mr. Shaik Asif Ali')
  ),
  contest(
    'Castellete',
    'Build an arch in brickwork',
    by('K. Kalyani, B. Sameera, P. Harish, S. Balachndra Naidu', 'Mr. P. Sarath')
  ),
  contest(
    'Techniz',
    'Technical quiz',
    by('D. Trinadh Akhil, B. Alekhya Lakshmi, P. Narayana, V. Aswithakshaya', 'Mr. Y. Venkatesh')
  ),
  contest('Technova', 'Project expo', by('Jammu Anajli, Paidi Saranya, Raghuram', 'Dr. M. Balendra Mouli')),
  spot('Technobuzz', 'Quick technical questions, answered on the spot', by('K. Bhulakshmi, O. Sharmila, B. Jayasri, B. Purna Chandu', 'Dr. K. Satya Eswar')),
  spot('Shutterbug', 'A photography contest', by('N. Jaswanth', 'Mrs. P. V. R. Sravya')),
  spot(
    'Indiana Cube',
    'A puzzle challenge against the clock',
    by('P. Manoj Kumar, M. Chitti Veeraveni, B. Purnachandu, M. Prudhvi Sai', 'Mrs. P. Sumanjali')
  ),
];
