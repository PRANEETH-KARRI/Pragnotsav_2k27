/*
 * The people of the college on the home page, with the roles, photographs and facts of anits.org.
 * The name of the principal can be changed in Sys Admin; the photograph and the text then go.
 */
export const COLLEGE_PEOPLE = [
  {
    role: 'Principal',
    name: 'Prof. V. Rajyalakshmi',
    photo: '/assets/people/principal.webp',
    about: 'At ANITS for more than two decades, earlier as Dean of Academics and Head of the ECE Department.',
  },
  {
    role: 'Dean, Student Affairs',
    name: 'Prof. B. N. D. Narasinga Rao',
    photo: '/assets/people/dean.webp',
    about: 'Professor of Civil Engineering and Convener of the Anti-Ragging Committee.',
  },
  {
    role: 'Coordinator, Student Affairs',
    name: 'Dr. B. Brahmaji',
    photo: '/assets/people/coordinator.webp',
    about: 'Associate Professor of Physics.',
  },
];

/* The heads of the departments: a photograph shows only while Sys Admin still has the same name */
const HOD_NAMES = {
  cse: 'Prof. Srinivas Gorla',
  ece: 'Prof. Dr. B. Jagadeesh',
  eee: 'Dr. J. Vijaya Kumar',
  chemical: 'Dr. R. Srikanth',
  mech: 'Dr. B. Naga Raju',
  it: 'Prof. M. Rekha Sundari',
  csm: 'Dr. K. Selvani Deepthi',
  csd: 'Prof. Adinarayana Salina',
  civil: 'Dr. J. Vikranth',
};

export const hodPhoto = (dept) => HOD_NAMES[dept.id] === dept.hod.name && `/assets/people/hod-${dept.id}.webp`;
