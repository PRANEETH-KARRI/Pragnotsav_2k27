/*
 * The people of the college on the home page, in the order they are shown, with the roles,
 * photographs and facts of anits.org.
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
    role: 'Director, IQAC',
    name: 'Prof. T. V. Hanumantha Rao',
    photo: '/assets/people/iqac.webp',
    about: 'Professor of Mechanical Engineering.',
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

/* The Student Council: its faculty coordinator, then the executive body in the order of its poster */
export const COUNCIL_COORDINATOR = {
  role: 'Coordinator, Student Council',
  name: 'Mr. Yogesh Bavana',
  photo: '/assets/people/council-coordinator.webp?v=2',
  about: 'Trainer for Verbal and Soft Skills in the Department of Training and Placements.',
};

export const COUNCIL_TEAM = [
  { role: 'President', name: 'B. Pranathi Hiranmayi', photo: '/assets/people/council-president.webp' },
  { role: 'Vice President', name: 'Praneeth Karri', photo: '/assets/people/council-vice-president.webp?v=2' },
  { role: 'Secretary', name: 'Md. Sheihjadi', photo: '/assets/people/council-secretary.webp?v=2' },
  { role: 'Joint Secretary', name: 'Sushmasri Ganni', photo: '/assets/people/council-joint-secretary.webp?v=2' },
  { role: 'Treasurer', name: 'M. Mohith Kumar', photo: '/assets/people/council-treasurer.webp?v=2' },
  { role: 'Joint Treasurer', name: 'Yamuna Patoju', photo: '/assets/people/council-joint-treasurer.webp?v=2' },
];

/* Who made this website, above the copyright line of the home page */
export const CONTRIBUTORS = [
  { role: 'Website Developer', name: 'Praneeth Karri', regNo: 'A23126510088', note: 'Computer Science and Engineering' },
  { role: 'Website Planner', name: 'Md. Sheihjadi', regNo: 'A23126510098', note: 'Computer Science and Engineering' },
  { role: 'Mascot Artist', name: 'Bada Teja', regNo: 'A23126520003', note: 'Mechanical Engineering' },
  { role: 'Photographer', name: 'Penta Balaram Murthy', regNo: 'A24126511039', note: 'Information Technology' },
];

/* The heads of the departments: a photograph shows only while Sys Admin still has the same name */
const HOD_NAMES = {
  cse: 'Prof. Srinivas Gorla',
  ece: 'Prof. Dr. B. Jagadeesh',
  eee: 'Dr. J. Vijaya Kumar',
  chemical: 'Dr. R. Srikanth',
  mech: 'Dr. B. Naga Raju',
  it: 'Dr. M. Rekha Sundari',
  csm: 'Dr. K. Selvani Deepthi',
  csd: 'Prof. Adinarayana Salina',
  civil: 'Dr. J. Vikranth',
};

export const hodPhoto = (dept) => HOD_NAMES[dept.id] === dept.hod.name && `/assets/people/hod-${dept.id}.webp`;
